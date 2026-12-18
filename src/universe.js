import { T, random, v, sin, cos, TAU, sqrt } from './math.js'
import { solar } from './surface.js'
const skyVS=`
varying vec3 ray;
uniform mat3 orientation;
void main(){
  ray=orientation*position;
  gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
}`
const noise=`
uniform sampler2D field;
float noise3(vec3 p) {
  vec3 a=floor(p),b=fract(p);
  b=b*b*(3.-2.*b);
  vec2 st=a.xy+vec2(37.,79.)*a.z+b.xy;
  vec2 n=textureLod(field,(st+.5)/256.,0.).rg;
  return mix(n.r,n.g,b.z);
}
float fbm(vec3 p) {
  float a=.52;float s=0.;
  for(int i=0;i<8;i++){
    s+=a*noise3(p);
    p=mat3(.8,.6,0.,-.36,.48,.8,.48,-.64,.6)*p*2.063+5.9;
    a*=.52;
  }
  return s;
}
float sat(float n){return clamp(n,0.,1.);}
`
const clouds=`
varying vec3 ray;
uniform vec3 sun;
`+noise+`
void main() {
  vec3 p=normalize(ray);
  vec3 d=p*3.4+14.1;
  vec3 warp=vec3(fbm(d),fbm(d+13.8),fbm(d-8.));
  float c=fbm(d*1.84+warp*2.);
  float b=fbm(d*4.9+warp*3.6);
  float filaments=fbm(d*11.+warp*12.);
  float disk=dot(p,normalize(vec3(.18,.95,-.36)))+.06;
  float arc=abs(disk+(warp.x-.5)*.56);
  float dust=exp(-4.3*arc);
  float den=sat((1.-c)*1.9-.62);
  float f=pow(den,2.)*(.12+1.35*dust);
  float knot=pow(sat((b-.37)*2.6),2.)+.18*filaments;
  float contrast=smoothstep(.26,.63,warp.z);
  vec3 tint=mix(vec3(.008,.16,.28),vec3(.146,.091,.245),contrast);
  tint=mix(tint,vec3(.61,.192,.091),smoothstep(.55,.81,warp.y+.2*(filaments-.5)));
  vec3 col=vec3(.0026,.0049,.015)+vec3(.004,.016,.044)*dust;
  col+=tint*f*(.19+.9*knot);
  col+=vec3(.096,.17,.24)*dust*knot*pow(sat((.54-c)*5.),3.);
  col*=.46+.63*smoothstep(.34,.56,b);
  gl_FragColor=vec4(col,1.);
}`
// Directions within the planet's apparent disc form a compact chart.
// Generate light, relief and cloud colour in this chart just once.
// Visible directions, ring intersections and the outer glow are live.
const cap=`
const vec3 axis=normalize(vec3(.68,-.84,-.57));
const vec3 east=normalize(cross(vec3(0.,1.,0.),axis));
const vec3 north=cross(axis,east);
`
const globeMap=`
varying vec2 coords;
uniform vec3 sun;
`+noise+cap+`
void main(){
  vec2 uv=(coords-.5)/.75;
  float r=.661;
  float dp=sqrt(max(0.,1.-dot(uv,uv)));
  float q=max(0.,r*r-dot(uv,uv));
  vec3 p=uv.x*east+uv.y*north+axis*dp;
  vec3 n=normalize(p*(dp-sqrt(q))-axis);
  float mu=dot(n,-p);
  float day=dot(sun,n);
  vec3 a=6.*n+6.45;
  vec3 w=vec3(fbm(a),fbm(a+4.98),fbm(a-2.84));
  float land=fbm(a*.92+w*.85);
  float cloud=fbm(a*5.1+6.*w);
  float swirl=fbm(a*16.+w*20.);
  float mass=smoothstep(.53,.67,land+.05*swirl);
  float white=sat((cloud-.41)*2.5)*(.57+.77*swirl);
  vec3 sea=mix(vec3(.003,.038,.098),vec3(.021,.23,.26),smoothstep(.42,.65,land));
  vec3 soil=mix(vec3(.145,.185,.12),vec3(.33,.25,.14),w.y);
  vec3 albedo=mix(mix(sea,soil,mass),vec3(.32,.44,.6),white);
  float irradiance=smoothstep(-.14,.5,day);
  vec3 col=albedo*(.018+.13*max(0.,day))+
    vec3(.003,.006,.017)+irradiance*vec3(.002,.013,.033);
  float air=pow(1.-sat(mu),3.);
  col+=vec3(.012,.113,.29)*air*(.24+irradiance);
  col+=vec3(.089,.48,.95)*pow(1.-sat(mu),15.)*(.2+irradiance);
  col*=.87+.17*swirl;
  gl_FragColor=vec4(col,1.);
}`
const skyFS=`
uniform mat4 projectionMatrix;
uniform mat3 orientation;
uniform vec2 viewport;
uniform samplerCube cosmos;
uniform highp sampler2D crust;
uniform vec3 sun;
`+noise+cap+`
void main(){
  vec2 screen=(gl_FragCoord.xy*2.-viewport)/viewport;
  vec3 dir=vec3(screen.x/projectionMatrix[0][0],screen.y/projectionMatrix[1][1],-1.);
  vec3 p=normalize(orientation*(dir*mat3(viewMatrix)));
  vec3 col=textureCube(cosmos,p).rgb*.64+vec3(.0006,.0007,.001);
  float dp=dot(p,axis);
  float r=.661;
  float q=r*r-1.+dp*dp;
  if(dp>0.){
    vec3 normal=normalize(vec3(-.22,.94,.293));
    float plane=dot(normal,axis)/dot(normal,p);
    float rho=length(p*plane-axis)/r;
    bool front=plane<dp-sqrt(max(q,0.));
    if(q>=0.) {
      vec2 uv=vec2(dot(p,east),dot(p,north))*.75+.5;
      col=texelFetch(crust,ivec2(uv*vec2(textureSize(crust,0))),0).rgb;
    } else {
      float rim=exp(q*79.);
      col+=vec3(.022,.127,.34)*rim*(1.+1.8*exp(q*280.));
    }
    if (plane>0.&&rho>1.18&&rho<1.72&&(q<0.||front)) {
      float a=smoothstep(1.18,1.24,rho)*(1.-smoothstep(1.54,1.72,rho));
      float b=noise3(vec3(170.*rho,13.,71.));
      float c=noise3(vec3(52.*rho,81.,8.));
      float gap=smoothstep(.014,.019,abs(rho-1.469));
      float w=a*(.35+.4*b+.45*c)*(.16+.84*gap);
      col=mix(col,vec3(.091,.13,.176)*(.6+.5*c),w*.52);
    }
  }
  // A sunlit, airless satellite beyond the aft echelons.
  vec3 farMoon=normalize(vec3(-.906,.097,-.438));
  float md=dot(farMoon,p);
  if(md>.972) {
    float r=.072;
    float d=r*r-1.+md*md;
    if(d>0.) {
      vec3 n=normalize(p*(md-sqrt(d))-farMoon);
      float facing=max(0.,dot(n,-p));
      float day=dot(sun,n);
      vec3 gs=n*4.6+23.71;
      float scars=fbm(gs);
      float detail=fbm(gs*7.8+scars*2.6);
      float relief=(detail-.48)*.08+(scars-.43)*.11;
      vec3 rock=mix(vec3(.115,.048,.041),vec3(.61,.31,.135),smoothstep(.32,.67,scars+.26*(detail-.5)));
      col=vec3(.003,.005,.014)+rock*(.067+1.27*pow(max(.0,day+relief),.78))*(.46+detail);
      col+=vec3(.076,.125,.183)*pow(1.-facing,3.)*.35;
      col+=vec3(.93,.46,.17)*pow(1.-facing,6.)*smoothstep(-.1,.47,day);
    } else {
      float rim=exp(-abs(d)*674.);
      col+=vec3(.23,.093,.036)*rim*rim*(.16+.84*max(0.,dot(normalize(p-farMoon),sun)));
    }
  }
  float h=length(sun-p);
  col+=vec3(.99,.68,.4)*(.002/(.0003+h*h)+.025*exp(-h*3.)+10.*(1.-smoothstep(.012,.014,h)));
  gl_FragColor=vec4(col,1.);
}`
export function universe(renderer) {
  const rng=random(31145),data=new Uint8Array(256*256*2)
  for(let i=0;i<65536;i++) data[i*2]=rng()*256
  for(let i=0;i<65536;i++) data[2*i+1]=data[2*(((i+37)&255)+((i+79*256)&65280))]
  const field=new T.DataTexture(data,256,256,T.RGFormat)
  field.magFilter=field.minFilter=T.LinearFilter
  field.wrapS=field.wrapT=T.RepeatWrapping;field.needsUpdate=true
  const orientation={value:new T.Matrix3()}
  const uniforms={field:{value:field},sun:{value:solar},orientation}
  const makeSky=fragmentShader=>{
    const mat=new T.ShaderMaterial({uniforms,vertexShader:skyVS,fragmentShader,
      side:T.BackSide,depthTest:true,depthWrite:false})
    const o=new T.Mesh(new T.BoxGeometry(2,2,2),mat)
    o.frustumCulled=false;o.renderOrder=-1000
    return o
  }
  const rt=new T.WebGLCubeRenderTarget(768,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const sky=makeSky(clouds)
  new T.CubeCamera(.05,5,rt).update(renderer,sky)
  sky.material.dispose();sky.geometry.dispose()
  const map=new T.WebGLRenderTarget(4096,4096,{type:T.HalfFloatType,depthBuffer:false})
  const tile=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{field:{value:field},sun:{value:solar}},
    vertexShader:`varying vec2 coords;void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:globeMap,depthWrite:false,depthTest:false
  }))
  tile.frustumCulled=false
  renderer.setRenderTarget(map)
  renderer.render(tile,new T.OrthographicCamera(-1,1,1,-1,0,2))
  renderer.setRenderTarget(null)
  tile.material.dispose();tile.geometry.dispose()
  uniforms.crust={value:map.texture}
  uniforms.cosmos={value:rt.texture}
  // Reconstruct one ray per subsample; a single screen triangle avoids
  // perspective interpolation differences across the six sky cube faces.
  const viewport=uniforms.viewport={value:new T.Vector2()}
  const face=new T.BufferGeometry()
  face.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const background=new T.Mesh(face,new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:true,
    vertexShader:`void main(){gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:skyFS
  }))
  background.frustumCulled=false;background.renderOrder=-1000
  let stars=[],tint=[]
  const planet=v(.68,-.84,-.57).normalize(),moon=v(-.906,.097,-.438).normalize()
  for(let i=0;i<19800;i++) {
    const az=rng()*TAU,y=rng()*2-1,h=sqrt(1-y*y)
    const dir=v(cos(az)*h,y,sin(az)*h)
    if(dir.dot(planet)>.749||dir.dot(moon)>.99739)continue
    stars.push(...dir.toArray())
    const intensity=.09+Math.pow(rng(),7)*1.17+(rng()<.022?1.5:0)
    const c=rng()
    tint.push(c<.35?1:.58,c<.35?.74:.84,c<.35?.44:1,intensity)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(stars,3))
  geo.setAttribute('tint',new T.Float32BufferAttribute(tint,4))
  const size={value:1}
  const pts=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{size,orientation},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`uniform mat3 orientation;attribute vec4 tint;varying vec4 light;uniform float size;
      void main(){
        light=tint;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*transpose(orientation)*position,1.);
        gl_Position=p.xyww;
        gl_PointSize=max(1.35,(1.65+light.w*1.7)*size);
      }`,
    fragmentShader:`varying vec4 light;
      void main(){
        vec2 p=gl_PointCoord-.5;float r=dot(p,p);
        gl_FragColor=vec4(light.rgb*light.w*(exp(-24.*r)+.032*exp(-10.*r)),1.);
      }`
  }))
  pts.frustumCulled=false;pts.renderOrder=-100
  return {view(bridge){const a=bridge?-1.12:0,b=bridge?-.115:0
    orientation.value.set(cos(a),sin(a)*sin(b),sin(a)*cos(b),0,cos(b),-sin(b),-sin(a),cos(a)*sin(b),cos(a)*cos(b))},addTo(scene){scene.add(background,pts)},resize(w,h){size.value=h/970;viewport.value.set(w,h)}}
}
