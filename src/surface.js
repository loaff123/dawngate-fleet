import { T, v, phase, sin, smooth, windowed } from './math.js'
const vs=`
attribute vec4 pigment;
varying vec3 N, P, L, face;
flat varying vec4 paint;
void main(){
  mat4 model=modelMatrix;
  #ifdef USE_INSTANCING
    model=modelMatrix*instanceMatrix;
  #endif
  vec4 w=model*vec4(position,1.);
  P=w.xyz; L=position;
  face=abs(normal);
  N=mat3(model)*normal;
  paint=vec4(pigment.rgb/255.,pigment.a);
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const fs=`
varying vec3 N,P,L,face;
flat varying vec4 paint;
uniform vec3 sun;
uniform highp sampler2DShadow shadowTex;
uniform mat4 solarPV;
float shade(vec3 n){
  vec3 c=(solarPV*vec4(P+n*.53,1.)).xyz*.5+.5;
  if(max(abs(c.x-.5),abs(c.y-.5))>.498)return 1.;
  vec2 r=vec2(1./4096.,1./3072.)*.72;
  c.z-=.000039;
  return .25*(texture(shadowTex,c+vec3(r,0.))+texture(shadowTex,c-vec3(r,0.))+
     texture(shadowTex,c+vec3(-r.x,r.y,0.))+texture(shadowTex,c+vec3(r.x,-r.y,0.)));
}
uniform float t,beat,charge,power,shield;
uniform vec4 drive;
uniform int room;
uniform vec4 lights[8], strikes[4], periods[4];
uniform vec3 lightColors[8];
float sat(float f){return clamp(f,0.,1.);}
float hash(vec3 p){
  p=fract(p*vec3(.1031,.11369,.13787));
  p+=dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
}
float fall(float x,float y){return 1./(1.+x*x/(y*y));}
float bell(float x,float w){return exp(-abs(x)/w);}
float stroke(float x,float width) {float d=fwidth(x);return (1.-smoothstep(width,width+d,abs(fract(x+.5)-.5)))*(1.-smoothstep(.15,.6,d));}
void main(){
  vec3 n=normalize(N);
  vec3 V=normalize(cameraPosition-P);
  float d=distance(cameraPosition,P);
  int m=int(paint.a+.5);
  vec3 base=paint.rgb*paint.rgb;
  float metal=m==4||m==5||m==6||m==12||m==25?.68:.12;
  bool rock=(m>=17 && m<=23)||(m>=50&&m<=52);
  vec3 cell=floor(L-(face*.02));
  vec2 uv=face.x>.5?L.zy:(face.y>.5?L.xz:L.xy);
  float footprint=length(fwidth(uv));
  float fine=1.-smoothstep(.25,1.4,footprint);
  float var=hash(cell)-.5;
  vec2 edge=.5-abs(fract(uv)-.5);
  float seam=1.-smoothstep(.013,.035+min(footprint,.5)*.38,min(edge.x,edge.y));
  base*=(1.+var*fine*(rock?.35:.054))*(1.-seam*fine*(rock?.17:.105));
  float freq=hash(floor(cell/vec3(13.,7.,9.)));
  base*=1.+(freq-.5)*(rock?.28:.055);
  float ndl=dot(n,sun), ndv=sat(dot(n,V));
  vec3 h=normalize(V+sun);
  float spec=sat(dot(h,n));
  float fres=pow(1.-ndv,3.);
  vec3 light=vec3(0.),glint=vec3(0.),e=vec3(0.);
  bool day=room==0||(room==1&&(abs(P.z)>233.||abs(P.x+74.)>92.||abs(P.y+16.)>53.))||(room==2&&P.z< -90.);
  if(day){
    float sunlit=ndl>0.?(room==2?1.:shade(n)):0.;
    vec3 sky=mix(vec3(.045,.076,.149),vec3(.205,.309,.487),n.y*.5+.5);
    vec3 reflected=reflect(-V,n);
    float rim=smoothstep(.05,.68,reflected.y);
    float skyLight=.45+.55*smoothstep(-.8,.67,reflected.x);
    float bounce=.48+.48*cos(reflected.z*3.1+reflected.y);
    sky+=vec3(.092,.12,.162)*max(0.,n.z)*(.61+.48*skyLight);
    float edge=pow(sat(dot(normalize(vec3(.3,.6,-.88)),reflected)),14.);
    glint+=vec3(.02,.037,.067)*(rim*1.7+bounce*.24+edge*4.)*(.4+metal)*(rock?.12:1.);
    glint+=vec3(.038,.056,.083)*pow(max(0.,1.-ndv),4.)*(.2+rim);
    light=sky+max(0.,ndl)*sunlit*vec3(1.69,1.36,.99);
    light+=vec3(.07,.165,.275)*max(0.,dot(n,normalize(vec3(-.4,.2,-.9))));
    glint+=sunlit*(.034+metal*.16)*pow(spec,13.)*vec3(1.,.83,.71);
    glint+=sunlit*pow(spec,84.)*metal*vec3(.33,.28,.21);
    glint+=vec3(.023,.047,.085)*fres*(.6+.7*metal);
    if(drive.x>0.){
      float x=L.x/drive.x;
      float s=drive.z*(.23+1.22*bell(x-drive.w,.17));
      light+=vec3(.031,.36,.47)*s;
      glint+=vec3(.011,.094,.16)*s*(.29+fres);
      float rear=1.-smoothstep(-.81,-.43,x);
      light+=vec3(.035,.27,.61)*rear*drive.y;
      glint+=vec3(.004,.063,.105)*rear*drive.y*(fres+.3);
    }else light+=vec3(.007,.033,.053)*shield;
    float plume=smoothstep(480.,550.,-P.x)*fall(P.y,68.)*fall(P.z,186.);
    light+=vec3(.02,.31,.62)*plume*(.35+power*1.5);
    glint+=vec3(.01,.095,.18)*plume*power;
    light+=vec3(.08,.67,.57)*charge*fall(P.z,64.)*fall(P.y,88.)*smoothstep(172.,426.,P.x);
  } else {
    light=vec3(.034,.045,.101)*(.84+.53*n.y);
    float facing=.53+.34*n.y-.21*n.z+.23*n.x;
    vec3 reflected=reflect(-V,n);
    glint+=vec3(.02,.046,.078)*pow(abs(reflected.y),7.)*(.35+metal);
    glint+=vec3(.012,.021,.05)*pow(max(0.,-reflected.z),6.);
    light+=vec3(.078,.131,.223)*max(0.,facing);
    glint+=vec3(.012,.027,.046)*fres;
    if(room==1){
      float bay=fall(abs(P.z)-206.,58.);
      float x=abs(P.x+74.);
      float strip=fall(P.y+51.,8.)*fall(x-22.,6.);
      float lane=.5+.5*cos((P.z+t*62.85)*.17995);
      float span=.5-.5*cos(P.z*.125663706);
      float desk=fall(P.y+21.,15.)*fall(x-44.,15.)*span;
      float bar=fall(P.y+5.,15.)*fall(x-34.,9.)*span;
      light+=vec3(.4,.69,.97)*bay*(.57+.39*n.y);
      light+=vec3(.05,.12,.19)*(.14+.86*span)*(1.+n.y*.76);
      light+=vec3(.62,.33,.16)*desk+vec3(.31,.62,.91)*bar;
      light+=vec3(.094,.89,1.21)*strip*(.49+lane);
      glint+=vec3(.04,.081,.13)*bar*(.22+fres);
      glint+=vec3(.01,.12,.155)*strip*(.57+.42*lane);
    } else if(room==2) {
      float rad=length(P.xz);
      float table=fall(rad,16.)*fall(P.y-17.,11.);
      float screen=fall(abs(P.x)-46.,11.)*pow(.5+.5*cos((P.z+4.)*.2856),2.);
      float scan=.5+.5*cos(P.z*.096+t*1.91);
      light+=vec3(.035,1.,1.36)*table;
      light+=vec3(.34,.57,.88)*(1.-smoothstep(-68.,55.,P.z))*(.68-.32*n.z);
      light+=vec3(.51,.29,.13)*screen;
      light+=vec3(.042,.45,.68)*screen*scan;
      glint+=vec3(.014,.076,.13)*(table+screen)*(.22+fres);
    } else if(room==3){
      float rad=length(P.xz);
      float f=sat(dot(n,-normalize(vec3(P.x,.0001,P.z))))*.7+.44;
      float wave=.73+.24*cos(P.y*.064-beat*32.)+.25*cos(beat*24.);
      light+=vec3(.05,1.16,1.74)*fall(rad-23.,29.)*f*wave;
      float deck=fall(mod(P.y+21.,39.)-18.,7.)*fall(rad-101.,15.);
      light+=vec3(.038,.29,.42)*deck*(.91+.35*wave);
      light+=vec3(.55,.2,.042)*fall(rad-48.,14.)*fall(mod(P.y+44.,39.)-17.,7.);
      glint+=vec3(.018,.04,.062)*deck;
      glint+=vec3(.005,.081,.106)*fall(rad-26.,33.)*f*wave*(.29+fres);
    } else {
      float a=.64+.36*cos(.21*P.z+t*4.);
      float cycle=.5+.5*cos(P.z*.0795+t*6.45);
      float bright=pow(cycle,4.);
      light+=vec3(.78,.24,.066)*(.19+1.25*bright)*a*fall(abs(P.x)-28.,18.);
      light+=vec3(.95,.41,.13)*fall(abs(P.x)-28.,12.)*fall(P.y,15.)*fall(mod(P.z+9.,32.)-16.,6.);
      glint+=vec3(.14,.071,.012)*fall(abs(P.x)-27.,12.)*bright;
      light+=vec3(.09,.15,.32)*max(0.,dot(n,normalize(vec3(.21,.63,.65))));
      light+=vec3(.86,.31,.073)*fall(P.z+175.,25.);
      light+=vec3(.15,.48,.61)*fall(P.y+26.,6.);
    }
  }
  for(int i=0;i<8;i++) {
    vec4 src=lights[i];
    if(src.w<=0.)continue;
    vec3 rel=src.xyz-P;
    float f=max(0.,1.-dot(rel,rel)/(src.w*src.w));
    if(f>0.){
      float q=f*f/(1.+7.*(1.-f));
      float nl=dot(n,normalize(rel));
      light+=lightColors[i]*q*(.28+.72*max(nl,0.));
      glint+=lightColors[i]*q*(.048+.165*pow(sat(dot(normalize(rel)+V,n)*.5),18.));
    }
  }
  if(m>=32){
    float glow=1.5;
    if(m==32||m==33)glow=2.35;
    if(m==34)glow=3.3;
    if(m==35||m==36)glow=3.2;
    if(m==37)glow=3.5;
    if(m==39)glow=.82;
    if(m==40){
      float engineGlow=6.3*(drive.x>0.?drive.y:power)+3.8;
      if(abs(L.x)<=18.&&abs(L.y)<9.&&abs(L.z)<16.)engineGlow=2.31;
      glow=engineGlow+.36*sin(beat*49.+L.y*.22);
    }
    if(m==41)glow=.46+charge*6.;
    if(m==42){
      float wave=smoothstep(-.066,.11,charge-.09-.78*sat((P.x-207.)/320.));
      float wavelet=.5+.5*cos(.079*P.x-8.2*t);
      glow=.086+wave*(2.6+wavelet*2.);
    }
    if(m==43){
      float axis=atan(P.x,P.z);
      float v1=pow(.5+.5*cos(P.y*.36-t*4.4+axis*6.),3.);
      float v2=pow(.5+.5*sin(P.y*.24+t*3.+axis*5.),3.);
      float gap=smoothstep(0.,.52,.5+.5*cos(P.y*.16534));
      glow=(1.35+3.28*v1+1.38*v2)*(.68+.47*gap);
      base=mix(vec3(.003,.26,.55),vec3(.37,1.,.96),.22+.58*v1+.19*v2);
    }
    if(m==44) {
      float travelling=pow(.5+.5*cos(P.z*.0795+t*6.45),3.);
      glow=.22+4.6*travelling;
      if(abs(P.y)<19.&&P.z< -176.)glow=2.67+.64*sin(t*5.);
      base=mix(vec3(.96,.16,.031),vec3(1.,.55,.11),travelling);
    }
    if(m==45)glow=.78+.27*sin(t*2.+L.x);
    if(m==46)glow=1.6+.35*cos(L.x*.32+t*2.);
    if(m==47)glow=1.2+5.*pow(max(0.,cos(beat*54.+L.x*.02)),12.);
    if(m==48)glow=2.1+.5*cos(L.z*.41+t*4.);
    if(m==49)glow=.28;
    if(m>=50&&m<=52)glow=0.;
    if(m==53)glow=.9+2.1*pow(.5+.5*cos(beat*38.-L.x*.046),9.);
    if(m==54)glow=.39+1.73*smoothstep(52.,53.9,t)*(1.-smoothstep(56.1,57.5,t));
    if(!day && m!=40)glow*=m==44?.88:m==43?.97:room==2?.61:room==1?.71:.77;
    if(room==4 && m==35)glow*=.67;
    if(m==40&&room==1&&abs(P.x+74.)>28.)glow*=.21;
    if(m==40&&room==1&&abs(P.x+74.)<=28.)glow*=.73;
    e=base*glow*(.76+.24*ndv);
    if(m>=50&&m<=52){
      float strength=0.;
      float depth=0.;
      for(int i=0;i<4;i++){
        vec3 off=(P-strikes[i].xyz)/strikes[i].w;
        vec4 period=periods[i];
        float k=length(off+vec3(.83,0.,0.));
        float age=t-period.x;
        float onset=smoothstep(.01,.176,age-k*period.z);
        float fade=exp(-max(0.,t-period.y-.74)*1.18);
        float spatial=1.-smoothstep(1.48,3.65,length(off));
        float force=onset*fade*spatial*period.w;
        if(force>strength){
          strength=force;
          depth=1.-smoothstep(.19,1.34,length(off.yz));
        }
      }
      float heat=strength*(.85+.35*var+.12*sin(L.y*.45+L.z*.37));
      base=vec3(.13,.058,.044);
      e=vec3(4.7,.81,.049)*heat*heat+vec3(1.12,.13,.008)*heat;
      if(m==50){
        float side=.5+.5*dot(n,normalize(vec3(-.41,.71,.65)));
        float grain=.7+.34*freq+.15*var;
        e*=grain*(.135+.19*side+.48*depth);
        e.g*=.64+.37*depth;
      }
      if(m==52)e*=1.14;
    }
    if(!rock)base*=.24;
  }
  if(!day){
    light*=vec3(.58,.55,.61)*(.62+.77*max(0.,dot(n,normalize(vec3(.45,.76,.54)))));
    glint*=.51;
    // Keep enclosing walls in the shade. Emission stays independent of
    // the diffuse levels and stair edges around the source catch its hue.
    float fill=1.;
    if(room==1){
      fill=.69+.18*fall(P.y+20.,17.)+.13*fall(abs(P.x+74.)-38.,15.);
      e*=m==40?1.:.88;
    }else if(room==2){
      fill=.61+.34*fall(length(P.xz),22.)+.13*fall(P.z+61.,28.);
      e*=m==46||m==45?1.02:.73;
    }else if(room==3){
      float deck=1.-smoothstep(40.,125.,length(P.xz));
      fill=.39+.49*deck;
      e*=.47+.52*deck;
    }else{
      fill=.48+.27*fall(P.z+173.,36.);
      e*=m==44||m==39?.95:.72;
    }
    glint*=fill;
    light*=fill;
  }
  vec3 col=base*light+glint*(rock?.29:1.)+e;
  vec3 haze=room==4?vec3(.057,.021,.015):(day?vec3(.013,.024,.053):vec3(.005,.013,.032));
  // Original extinction coefficients (.000091 outside, .00156 inside)
  // times log2(e). Doing the conversion here keeps the exponent stable
  // across large camera cuts on the D3D11 renderer.
  float density=day?.00013128524872:.00225060426378;
  col=mix(col,haze,1.-exp2(-d*density));
  gl_FragColor=vec4(col,1.);
}`
export const solar=v(.47,.86,.19).normalize()
export function surface(){
  const lights=Array.from({length:8},()=>new T.Vector4())
  const colors=Array.from({length:8},()=>v())
  const strikes=Array.from({length:4},()=>new T.Vector4())
  const periods=Array.from({length:4},()=>new T.Vector4())
  const neutral=new T.Vector4(0,0,0,0)
  const u={drive:{value:neutral},shadowTex:{value:null},solarPV:{value:new T.Matrix4()},strikes:{value:strikes},periods:{value:periods},t:{value:0},room:{value:0},beat:{value:0},sun:{value:solar},charge:{value:0},
    shield:{value:0},power:{value:0},lights:{value:lights},lightColors:{value:colors}}
  const mat=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs})
  // Models share geometry and material, but reflection follows the
  // advancing surface of each ship's own shield.
  mat.onBeforeRender=(_r,_s,_c,_g,obj)=>{
    const state=obj.userData.drive||neutral
    if(u.drive.value!==state){
      u.drive.value=state
      mat.uniformsNeedUpdate=true
    }
  }
  function set(t,room,shield,power,charge) {
    u.t.value=t;u.room.value=room;u.beat.value=phase(t);u.charge.value=charge
    u.shield.value=shield;u.power.value=power
    for(const p of lights)p.w=0
  }
  function point(i,pos,r,intensity,color){
    lights[i].set(pos.x,pos.y,pos.z,r)
    colors[i].copy(color).multiplyScalar(intensity)
  }
  return {mat,set,point,u,strikes,periods}
}
