// Emissive media only. Each ribbon has a physical start, end and two radii.
import { T, v, X,Y,Z, TAU, cos,sin, smooth, max,min, aimX } from './math.js'
export const aqua=v(.065,.92,1.27), turquoise=v(.055,1.,.76), frost=v(.71,1.,1.), gold=v(1.,.36,.048), sunlit=v(1.,.73,.26), lavender=v(.55,.21,1.21), red=v(1.,.09,.012)
const lightVS=`
attribute vec3 radiance;
attribute vec3 param;
varying vec3 hue,uvp;
void main(){
  hue=radiance;uvp=param;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`
const lightFS=`
varying vec3 hue,uvp;
void main(){
  float g=abs(uvp.y),u=uvp.x;
  float weight=exp(-g*g*5.)*(1.-smoothstep(.81,1.,g));
  if(uvp.z>.5)weight*=pow(max(0.,1.-u),uvp.z);
  if(uvp.z<-.5){
    float r=dot(vec2(u*2.-1.,uvp.y),vec2(u*2.-1.,uvp.y));
    weight=exp(-r*6.)*(1.-smoothstep(.76,1.,r));
    if(uvp.z<-1.5)weight=exp(-r*2.7)*(1.-smoothstep(.7,1.,r));
  }
  gl_FragColor=vec4(hue*weight,1.);
}`
export class Rays {
  constructor(scene,limit=9500){
    this.limit=limit;this.count=0
    const geo=new T.BufferGeometry()
    for(const k of ['position','radiance','param']){
      const data=new Float32Array(limit*12)
      geo.setAttribute(k,new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage))
      this[k]=data
    }
    const idx=[]
    for(let i=0;i<limit*4;i+=4)idx.push(i,i+1,i+2,i,i+2,i+3)
    geo.setIndex(idx)
    const mat=new T.ShaderMaterial({vertexShader:lightVS,fragmentShader:lightFS,blending:T.AdditiveBlending,
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
    const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=5
    this.mesh=mesh;scene.add(mesh)
    this.right=v();this.up=v();this.dir=v();this.cross=v();this.delta=v()
  }
  begin(camera){
    this.count=0
    this.eye=camera.position
    this.right.setFromMatrixColumn(camera.matrixWorld,0)
    this.up.setFromMatrixColumn(camera.matrixWorld,1)
    this.dir.setFromMatrixColumn(camera.matrixWorld,2)
  }
  emit(a,b,side,r0,r1,color,gain,mode,endGain=gain) {
    const i=this.count++
    if(i>=this.limit)return
    for(let k=0;k<4;k++){
      const front=k===0||k===3, s=k>=2?1:-1
      const p=front?a:b, w=s*(front?r0:r1), g=front?gain:endGain, off=12*i+k*3
      this.position[off]=p.x+side.x*w;this.position[off+1]=p.y+side.y*w;this.position[off+2]=p.z+side.z*w
      this.radiance[off]=g*color.x;this.radiance[off+1]=g*color.y;this.radiance[off+2]=g*color.z
      this.param[off]=front?0:1;this.param[off+1]=s;this.param[off+2]=mode
    }
  }
  line(a,b,w,color,gain,w2=w,mode=0,endGain=gain){
    if((gain<=0&&endGain<=0)||w<=0)return
    this.cross.subVectors(b,a).cross(this.delta.subVectors(this.eye,a)).normalize()
    this.emit(a,b,this.cross,w,w2,color,gain,mode,endGain)
  }
  dot(p,r,color,gain,ratio=1,soft=false) {
    if(gain<=0||r<=0)return
    this.emit(this.cross.copy(p).addScaledVector(this.right,-r*ratio),
      this.delta.copy(p).addScaledVector(this.right,r*ratio),this.up,r,r,color,gain,soft?-2:-1)
  }
  ring(p,n,r,w,color,gain,segments=86,start=0,end=TAU){
    if(r<=0||gain<=0)return
    const b=v().crossVectors(n,Math.abs(n.z)<.85?Z:X).normalize()
    const c=v().crossVectors(n,b).normalize()
    let prev=v()
    for(let i=0;i<=segments;i++){
      const angle=start+(end-start)*i/segments
      const q=p.clone().addScaledVector(b,r*cos(angle)).addScaledVector(c,r*sin(angle))
      if(i)this.line(prev,q,w,color,gain)
      prev=q
    }
  }
  end(){
    const g=this.mesh.geometry
    const n=min(this.count,this.limit)
    for(const a of Object.values(g.attributes)){
      a.clearUpdateRanges();a.addUpdateRange(0,n*12);a.needsUpdate=true
    }
    this.mesh.visible=n>0
    g.setDrawRange(0,n*6)
  }
}
export function jet(fx,p,dir,r,len,gain) {
  const tip=p.clone().addScaledVector(dir,len)
  const facing=max(0,v().subVectors(fx.eye,p).normalize().dot(dir))
  fx.dot(p,2.1*r,aqua,.32*gain)
  fx.dot(p,.77*r,frost,1.26*gain)
  fx.line(p,tip,r*1.25,aqua,1.08*gain,.035*r,1.5)
  fx.line(p,tip,.54*r,frost,1.29*gain,.02*r,2.48)
  fx.line(p,tip,r*1.68,aqua,.145*gain,.65*r,1.3)
  if(facing>.2)fx.dot(p,.126*r,aqua,.39*facing*gain,13)
  if(r>4.&&gain>.86){
    const g=(gain-.86)*facing
    fx.dot(p,2.88*r,aqua,.35*g)
    fx.dot(p,.17*r,aqua,.76*g,21)
    fx.line(p,tip,1.66*r,aqua,.35*g,.13*r,1.92)
  }
}
const shieldVS=`
varying vec3 n0,p0,q;
uniform vec3 radius;
uniform float spread;
void main(){
  q=position;
  vec3 p=position*radius*spread;
  vec4 f=modelMatrix*vec4(p,1.);
  p0=f.xyz;n0=normalize(mat3(modelMatrix)*(normal/radius));
  gl_Position=projectionMatrix*viewMatrix*f;
}`
const shieldFS=`
varying vec3 n0,p0,q;
uniform float timer,amt,opening;
uniform vec4 taps[3];
void main(){
  float f=1.-abs(dot(normalize(cameraPosition-p0),normalize(n0)));
  float x=q.x+.13*abs(q.y)+.05*sin(8.*q.z+timer);
  float ripple=sin(21.*x-timer*2.)*.5+.5;
  float ang=atan(q.z,q.y);
  float longitude=ang*2.546479;
  float latitude=q.x*8.-timer*.28+.18*sin(q.x*7.-timer);
  float lattice=abs(fract(latitude+abs(fract(longitude)-.5))-.5);
  float lines=(1.-smoothstep(.008,.019+min(.21,fwidth(lattice)),lattice));
  lines*=smoothstep(.03,.23,1.-abs(q.x));
  float curve=abs(fract(x*4.4+sin(ang*6.+timer*.74)*.048-timer*.33)-.5);
  float arcs=1.-smoothstep(.012,.035+min(.12,fwidth(curve)),curve);
  float front=opening*2.65-1.29;
  float wave=exp(-abs(x-front)*34.);
  float curtain=1.-smoothstep(front-.08,front+.08,x);
  float field=pow(f,2.75)*.47+.17*pow(f,8.)+.008;
  float building=1.-smoothstep(.74,1.,opening);
  vec3 col=vec3(.039,.54,1.)*(field*(.58+.25*ripple)+(.014+.056*f+.091*building)*lines+wave*.93);
  col+=vec3(.033,1.,.94)*(.062*pow(ripple,9.)*f+.38*wave+.055*arcs*(.34+f));
  col+=vec3(.11,.79,1.14)*pow(f,15.)*.84;
  for(int i=0;i<3;i++) {
    float age=taps[i].w;
    if(age<=0.||age>=1.)continue;
    float d=length(q-taps[i].xyz);
    float x=d-.51*age;
    float back=1.-smoothstep(.31,1.,age);
    float ring=exp(-abs(x)*112.)+.34*exp(-abs(x+.058)*84.);
    float glow=exp(-d*8.)*(1.-age)*1.8;
    col+=vec3(.21,.99,1.3)*(glow+.79*ring)*back*smoothstep(0.,.105,age);
  }
  gl_FragColor=vec4(col*amt*(.12+.88*curtain),1.);
}`
const globe=new T.SphereGeometry(1,128,64),small=new T.SphereGeometry(1,54,28)
export function shield(parent,radius,delay) {
  const taps=Array.from({length:3},()=>new T.Vector4(0,0,0,0))
  const uniforms={taps:{value:taps},timer:{value:0},amt:{value:0},opening:{value:0},spread:{value:0},radius:{value:radius}}
  const obj=new T.Mesh(radius.x>500?globe:small,new T.ShaderMaterial({uniforms,vertexShader:shieldVS,fragmentShader:shieldFS,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  obj.frustumCulled=false;obj.renderOrder=2;parent.add(obj)
  if(radius.x>500)obj.position.y=19
  return (t,state,contacts)=>{
    for(const tap of taps)tap.w=0
    if(contacts&&t>70){
      let n=0
      for(const hit of contacts){
        const age=(t-hit.t+.083)/.87
        if(age<=0||age>=1)continue
        taps[n++].set(hit.dir.x,hit.dir.y,hit.dir.z,age)
        if(n===3)break
      }
    }
    const u=t-67.25-delay
    const a=smooth(0,.38,u)*smooth(84.65,80.2,t)
    obj.visible=a>0
    uniforms.timer.value=t;uniforms.amt.value=a;uniforms.opening.value=smooth(0,2.45,u)
    state.z=a;state.w=uniforms.opening.value*2.65-1.29
    uniforms.spread.value=.59+.41*smooth(0,1.55,u)+.006*sin(u*3.)
  }
}
