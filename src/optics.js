import { T, min, max, round } from './math.js'
const vertexShader=`
varying vec2 uv0;
void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
`
const vertex=new T.BufferGeometry()
vertex.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
function quad(fragment,uni){
  let uniforms={}
  for(const key in uni)uniforms[key]={value:uni[key]}
  const mat=new T.ShaderMaterial({uniforms,vertexShader,
    fragmentShader:'varying vec2 uv0;\n'+fragment,depthTest:false,depthWrite:false})
  const o=new T.Mesh(vertex,mat)
  o.frustumCulled=false
  return {o,u:uniforms,mat}
}
function target(ms=0,depth=false){
  const t=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:depth,samples:ms})
  return t
}
const filter=`
uniform sampler2D img;
uniform vec2 dx;
uniform float threshold;
void main(){
  vec3 a=texture2D(img,uv0+dx).rgb+texture2D(img,uv0-dx).rgb;
  vec3 b=texture2D(img,uv0+vec2(-dx.x,dx.y)).rgb+texture2D(img,uv0+vec2(dx.x,-dx.y)).rgb;
  vec3 c=(a+b)*.25;
  float m=max(c.r,max(c.b,c.g));
  c*=mix(1.,smoothstep(.53,1.53,m),threshold);
  gl_FragColor=vec4(min(c,vec3(12.)),1.);
}`
const blur=`
uniform sampler2D img;
uniform vec2 dx;
void main(){
  vec3 c=texture2D(img,uv0).rgb*.227027;
  c+=.316216*(texture2D(img,uv0+dx*1.384615).rgb+texture2D(img,uv0-dx*1.384615).rgb);
  c+=.07027*(texture2D(img,uv0+dx*3.230769).rgb+texture2D(img,uv0-dx*3.230769).rgb);
  gl_FragColor=vec4(c,1.);
}`
const obscure=`
uniform sampler2D zTex;
uniform vec2 scale,px;
uniform float clipA,clipB;
float depthAt(vec2 uv){return clipB/(clipA-textureLod(zTex,uv,0.).x);}
vec3 point(vec2 uv,float z){return vec3((uv*2.-1.)*scale*z,-z);}
void main(){
  // The AO target is half the depth resolution on both axes. Avoid
  // nearest-neighbour ties between two depth texels on steep faces.
  vec2 uv=uv0+.25*px;
  float z=depthAt(uv);
  if(z>3510.){gl_FragColor=vec4(1.,z,0.,1.);return;}
  vec3 p=point(uv,z);
  vec2 X=vec2(px.x,0.),Y=vec2(0.,px.y);
  float a=depthAt(uv+X),b=depthAt(uv-X),c=depthAt(uv+Y),d=depthAt(uv-Y);
  vec3 dx=abs(a-z)<abs(z-b)?point(uv+X,a)-p:p-point(uv-X,b);
  vec3 dy=abs(c-z)<abs(z-d)?point(uv+Y,c)-p:p-point(uv-Y,d);
  vec3 N=normalize(cross(dx,dy));
  float diam=2.*scale.y*px.y*z;
  float r=min(52.,3.5+z*.065);
  float span=clamp(r/diam,5.,86.);
  float occ=0.;
  float spin=6.2831853*fract(.25*floor(gl_FragCoord.x)+.1875*floor(gl_FragCoord.y));
  vec2 dir=vec2(cos(spin),sin(spin));
  for(int i=0;i<22;i++) {
    float f=(float(i)+.35)/22.;
    vec2 u=uv+dir*px*(1.7+span*f*f);
    float sampleZ=depthAt(u);
    vec3 D=point(u,sampleZ)-p;
    float len=length(D)+.00001;
    float cosine=dot(N,D)/len;
    float w=1.-smoothstep(.16,1.,len/r);
    occ+=max(0.,cosine-.072-diam*.06/len)*w;
    dir=mat2(-.7373688,.6754903,-.6754903,-.7373688)*dir;
  }
  float ao=max(.115,pow(max(.05,1.-2.4*occ/22.),2.25));
  gl_FragColor=vec4(ao,z,0.,1.);
}
`
const finish=`
uniform vec2 px;
uniform sampler2D img,b0,b1,b2,b3,b4,ao;
float soften(){
  vec2 v=texture2D(ao,uv0).xy;
  float s=v.x,w=1.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 adj=texture2D(ao,uv0+vec2(float(x),float(y))*px*1.33).xy;
    float f=max(.0,1.-abs(v.y-adj.y)/(.16+.011*v.y));
    s+=adj.x*f;w+=f;
  }
  return s/w;
}
uniform float exposure;
vec3 develop(vec3 x) {
  x=max(vec3(0.),x-.0015);
  vec3 s=(x*(1.63*x+.21))/(x*(1.59*x+.72)+.22);
  return pow(clamp(s,0.,1.),vec3(.454545));
}
void main(){
  vec3 col=texture2D(img,uv0).rgb;
  float visibility=soften();
  float lum=max(col.r,max(col.g,col.b));
  col*=mix(visibility,1.,smoothstep(.62,1.55,lum));
  vec3 bloom=texture2D(b0,uv0).rgb*.19+texture2D(b1,uv0).rgb*.19+
    texture2D(b2,uv0).rgb*.17+texture2D(b3,uv0).rgb*.16+texture2D(b4,uv0).rgb*.15;
  vec2 r=uv0-.5;
  float lens=1.-.51*dot(r,r);
  col=(col+.31*bloom)*exposure*lens;
  float luma=dot(col,vec3(.2126,.7152,.0722));
  col=mix(vec3(luma),col,1.045);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
  gl_FragColor=vec4(develop(col)+(grain-.5)/255.,1.);
}`
export function optics(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:true})
  renderer.autoClear=false
  renderer.info.autoReset=false
  renderer.setClearColor(0x01030b)
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const main=target(0,true), ao=target()
  main.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType)
  ao.texture.minFilter=ao.texture.magFilter=T.NearestFilter
  const occlusion=quad(obscure,{zTex:main.depthTexture,scale:new T.Vector2(),px:new T.Vector2(),clipA:0,clipB:0})
  const chain=Array.from({length:5},()=>[target(),target()])
  const extract=quad(filter,{img:null,dx:new T.Vector2(),threshold:0})
  const gaussian=quad(blur,{img:null,dx:new T.Vector2()})
  const grade=quad(finish,{img:main.texture,ao:ao.texture,b0:chain[0][0].texture,b1:chain[1][0].texture,
    b2:chain[2][0].texture,b3:chain[3][0].texture,b4:chain[4][0].texture,px:new T.Vector2(),exposure:.89})
  function size(w,h) {
    renderer.setSize(w,h,false)
    // Resolve the fully shaded HDR scene with a 2 x 2 box. Solids, glass
    // and additive layers get the same four sub-pixel sample locations.
    main.setSize(2*w,2*h);ao.setSize(w,h)
    occlusion.u.px.value.set(1/w,1/h)
    grade.u.px.value.set(1/w,1/h)
    for(const pair of chain){
      w=max(1,round(w/2)); h=max(1,round(h/2))
      for(const rt of pair)rt.setSize(w,h)
    }
  }
  function pass(quad,rt) {
    renderer.setRenderTarget(rt)
    renderer.render(quad.o,cam)
  }
  function draw(scene,camera){
    renderer.info.reset()
    renderer.setRenderTarget(main)
    renderer.clear()
    renderer.render(scene,camera)
    const {near,far}=camera
    occlusion.u.clipA.value=far/(far-near)
    occlusion.u.clipB.value=near*far/(far-near)
    const h=Math.tan(camera.fov*Math.PI/360)
    occlusion.u.scale.value.set(h*camera.aspect,h)
    pass(occlusion,ao)
    let src=main
    for(let i=0;i<chain.length;i++){
      const [a,b]=chain[i]
      extract.u.img.value=src.texture;extract.u.threshold.value=i===0?1:0
      extract.u.dx.value.set(.25/a.width,.25/a.height);pass(extract,a)
      gaussian.u.img.value=a.texture;gaussian.u.dx.value.set(1/a.width,0);pass(gaussian,b)
      gaussian.u.img.value=b.texture;gaussian.u.dx.value.set(0,1/a.height);pass(gaussian,a)
      src=a
    }
    pass(grade,null)
  }
  return {renderer,size,draw,grade}
}
