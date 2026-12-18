import { T,v,X,Y,Z,group,sides,TAU,sin,cos,min,max,abs,sqrt,round,floor,clamp,smooth,phase,random,track } from './math.js'
import { Grid, M, mesh } from './grid.js'
import { exhaust } from './fleet.js'
import { inbound } from './camera.js'
import { guardJets,scoutJets,skiffJets } from './ships.js'
import { aqua,frost,gold,lavender,turquoise,sunlit } from './media.js'

const {air,coal,ink,night,slate,blue,silver,porcelain,pearl,white,saffron,gold:ochre,copper,brass,red,teal,jade,steel,cyan,mint,lamp,amber,hot,dim,engine,bore,rail,marker,rim}=M
export function hangar(world,mat,geos){
  const root=group(world,-74,-16,0),g=new Grid()
  g.b(0,-40,0,146,6,406,ink).b(0,39,0,147,5,408,night)
  for(const s of sides){
    g.b(s*71,0,0,6,76,406,night)
    g.b(s*65,23,0,12,21,400,slate)
    g.b(s*18,32,0,9,9,400,coal)
    g.b(s*18,27,0,4,2,400,dim)
    g.b(s*54,-32,0,43,11,406,slate)
    g.b(s*30,-34,0,5,6,406,steel)
    g.b(s*22,-37,0,7,2,406,coal)
    g.b(s*22,-35,0,3,2,406,mint)
    g.b(s*29,-34,0,2,3,406,brass)
  }
  for(let i=0;i<8;i++) {
    const z=175-50*i
    g.b(0,-37,z,39,2,48,i%2===0?night:slate)
    for(const s of sides) {
      const x=s*44
      g.b(x,-26,z,43,4,42,ink)
      g.b(x,-23,z,38,3,36,steel)
      g.b(x,-22,z,36,2,30,slate)
      g.b(x,-20,z+16,14,2,3,amber)
      g.b(25*s,-21,z,3,2,29,blue)
      g.b(24*s,-21,z,2,1,12,dim)
      g.b(31*s,-26,z,14,5,29,night)
      for(let k=0;k<3;k++)g.b(s*(25+k*6),-24,z+13,5,1,6,brass)
      g.b(66*s,1,z,6,41,37,coal)
      g.b(63*s,0,z,4,33,30,blue)
      g.b(60*s,4,z,4,2,29,amber)
      g.b(63*s,-9,z,4,8,29,night)
      g.b(46*s,18,z,18,16,20,ink)
      g.b(42*s,11,z,16,9,11,saffron)
      g.b(39*s,11,z+6,7,6,2,ink).b(s*39,11,z+7,4,2,2,amber)
      g.b(42*s,5,z,8,7,8,blue)
      g.b(47*s,0,z,18,5,6,steel)
      g.b(53*s,-2,z,6,5,7,night)
      g.b(53*s,-5,z,5,2,5,hot)
      g.b(49*s,11,z+6,7,5,2,amber)
      if(i<6||s===-1){
        const ship=mesh(root,geos.boat,mat,x,-14,z)
        ship.rotation.y=(s<0?0:Math.PI)+s*.14
      }
      g.b(28*s,-32,z,4,3,27,night)
      for(let j=0;j<5;j++)g.b(s*(29-j),-32+j*.5,z+16-j*2,3,2,3,ochre)
      g.b(s*14,-35,z,2,2,23,dim)
      g.b(s*14,-35,z+16,2,2,6,lamp)
      g.b(s*17,26,z,5,2,28,cyan)
      g.b(s*34,14,z,6,6,31,blue)
      g.b(s*34,10,z,3,2,23,lamp)
      g.b(44*s,0,z+23,8,65,7,night)
      g.b(40*s,0,z+23,5,58,9,slate)
      g.b(37*s,-16,z+23,4,22,9,blue)
      g.b(37*s,-3,z+23,6,7,10,saffron)
      g.b(35*s,-3,z+28,5,5,3,steel)
      g.b(35*s,-3,z+30,4,4,2,ink)
      g.b(35*s,-3,z+31,2,2,1,amber)
      g.b(35*s,7,z+29,4,9,4,night)
      g.b(35*s,9,z+31,2,4,2,teal)
      g.b(42*s,15,z+23,9,7,8,steel)
      g.b(41*s,15,z+28,6,2,2,i%3===1?amber:mint)
      for(let j=0;j<3;j++){
        g.b((35+j*3)*s,-20,z+28,2,6,3,j===1?saffron:night)
        g.b((37+j*3)*s,20,z+27,2,4,2,blue)
      }
      g.b(36*s,4,z+23,3,10,6,dim)
      g.b(37*s,-14,z+28,3,12,2,i%2?dim:steel)
      g.b(43*s,-19,z+23,8,8,12,night)
      g.b(43*s,-15,z+28,5,3,5,amber)
    }
    if(i%2===0){
      g.b(0,22,z+17,134,12,11,night)
      g.b(0,20,z+22,126,4,3,steel)
      g.b(0,18,z+21,47,2,5,dim)
      for(let k=-12;k<=12;k++)g.b(k*5,27,z+21,2,7,2,blue)
      g.b(0,31,z+21,129,2,2,brass)
    }
    for(let j=-1;j<=1;j++)g.b(6*j,32,z,5,5,42,slate)
  }
  for(const z of [198,50,-100,-200]){
    g.port(2,[0,-4,z],9,49,37,7,ink,.45,2)
    g.port(2,[0,-4,z+4],5,45,35,4,slate,.45)
    g.port(2,[0,-4,z+7],2,44,33,1,z===-100?amber:mint,.45)
  }
  for(let k=-7;k<=7;k++){
    const z=k*25
    for(const s of sides) {
      g.b(18*s,-35,z,3,1,16,blue)
      g.b(19*s,-34,z,1,1,8,ink)
      g.b(s*8,-35,z,7,1,22,slate)
      g.b(s*5,31,z,3,1,12,steel)
    }
    g.b(0,-35,z,4,2,19,night)
    g.b(0,-34,z-6,2,1,4,k%3===0?amber:dim)
  }
  g.mesh(root,mat)
  return (t,fx,light)=>{
    if(t>=17&&t<25.4){
      const [x,y,z]=track(inbound,t)
      light.point(0,v(x,y,z+17),44,2.66,aqua)
      for(let i=0;i<5;i++)light.point(i+1,v(-74,3,159-82*i),81,1.44,i%2?frost:aqua)
    }
    for(const s of sides)for(let j=0;j<12;j++){
      let z=202-(((t*419*.15+j*419/12)%419+419)%419)
      fx.line(v(-74+s*22,-49,z),v(-74+s*22,-49,z+10),1.3,frost,1.4,2)
    }
  }
}
function consoleBank(){
  const g=new Grid()
  g.b(0,2,0,13,4,7,ink).b(0,4,0,15,3,8,slate).b(0,6,0,13,1,6,coal)
  g.b(-2,7,-1,7,1,3,M.display).b(4,7,-1,2,1,3,amber)
  g.b(0,9,-3,14,5,2,night).b(-1,10,-2,10,3,1,M.display)
  g.b(5,10,-2,1,3,1,hot).b(2,10,-1,4,1,1,M.glyph)
  g.b(-6,6,3,2,1,2,saffron)
  for(let j=-2;j<3;j++) {
    g.b(j*2,7,2,1,1,1,j===2?amber:M.display)
    g.b(j*2,9,-1,1,1,1,j%2?teal:M.glyph)
  }
  g.b(-5,11,-1,3,1,1,dim)
  g.b(-4,4,4,5,1,1,dim)
  g.b(4,4,4,2,1,1,amber)
  return g
}
function photonicGlass(mat,projection=false) {
  return new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{t:mat.uniforms.t,kind:{value:projection?1:0}},
    vertexShader:`attribute vec4 pigment;varying vec3 hue,n,p,cell;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        cell=position;
        n=mat3(modelMatrix)*normal;
        hue=pigment.rgb/255.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 hue,n,p,cell;uniform int kind;uniform float t;
      void main(){
        float f=pow(1.-abs(dot(normalize(cameraPosition-p),normalize(n))),3.);
        float sweep=pow(.5+.5*cos(.79*cell.y+t*3.),6.);
        float tick=cos(6.283*cell.y)*.09;
        float peak=kind==1?.34+f*.37+sweep*.25+tick:.034+f*.21+sweep*.015;
        gl_FragColor=vec4(hue*hue*peak,1.);
      }`
  })
}
export function bridge(root,mat,geos){
  const g=new Grid(),desk=consoleBank(),glass=new Grid()
  g.b(0,-3,0,138,6,139,slate)
  g.b(0,62,0,138,5,139,ink)
  g.b(0,30,68,138,63,5,night)
  g.b(0,3,-64,132,8,7,ink)
  g.b(0,55,-64,136,14,7,slate)
  glass.b(0,27,-65,104,44,1,M.glass)
  for(const s of sides) {
    g.b(s*67,30,0,5,63,132,night)
    g.b(s*58,20,-64,18,41,8,night)
    g.b(s*27,53,1,8,13,131,blue)
    g.b(s*27,46,1,3,2,130,mint)
    g.b(s*45,52,-4,11,8,130,slate)
    g.b(s*55,5,-4,23,9,131,night)
    g.b(s*54,10,-4,24,3,132,blue)
    g.b(s*39,2,-6,14,6,126,ink)
    g.b(s*34,5,-6,5,2,123,steel)
    g.b(s*32,6,-6,1,2,123,cyan)
    g.b(s*51,25,-12,27,5,106,slate)
    g.b(s*41,25,-12,9,6,109,night)
    g.b(s*37,26,-12,2,2,106,dim)
    g.b(s*47,21,-12,3,1,105,amber)
    for(let j=0;j<5;j++){
      const z=40-j*22
      g.add(desk,s*52,12,z)
      g.add(desk,s*39,6,z-10)
      g.add(desk,s*48,28,z-6)
      g.b(s*62,23,z,6,49,8,blue)
      g.b(s*58,35,z,4,24,4,night)
      g.b(s*56,38,z,3,12,3,j%3?amber:mint)
      g.b(s*53,48,z,19,13,9,ink)
      g.b(s*44,43,z,11,7,7,steel)
      g.b(s*45,39,z,8,2,5,cyan)
      g.b(s*28,1,z,6,2,20,night)
      g.b(s*26,2,z,2,1,12,dim)
    }
    for(let j=0;j<3;j++){
      const z=19-j*26
      g.b(s*30,40,z,3,17,4,night)
      g.b(s*30,32,z,15,10,3,ink)
      g.b(s*30,32,z+2,13,8,1,teal)
      g.b(s*30,32,z+3,13,8,1,coal)
      if(s<0){
        g.port(2,[s*28,33,z+4],1,3,3,1,dim)
        g.b(s*28,33,z+4,2,2,1,M.glyph)
        for(let k=0;k<4;k++)g.b(s*34,32+k,z+4,2+(k+j)%3,1,1,k%3?teal:M.display)
        g.b(s*32,30,z+4,6,1,1,amber)
      }else{
        for(let k=0;k<6;k++){
          const h=2+(k*3+j)%4
          g.b(25+2*k,30+h/2,z+4,1,h,1,k===4?amber:dim)
          g.b(25+2*k,30+h,z+4,1,1,1,k===4?hot:M.glyph)
        }
      }
      g.b(s*30,29,z+4,12,1,1,teal)
      g.b(s*27,29,z+4,5,1,1,M.display)
      g.b(s*38,32,z,2,11,4,slate)
      g.b(s*38,32,z+3,1,8,1,brass)
      g.b(s*30,38,z,13,2,4,blue)
      g.b(s*29,38,z+2,9,1,1,dim)
    }
    for(let j=0;j<6;j++) {
      g.b(s*(52-j),10+5*j,-62,5,7,9,slate)
      g.b(s*(49-j),10+5*j,-58,2,7,2,dim)
    }
  }
  for(let j=0;j<5;j++){
    let z=53-j*26
    g.b(0,56,z,121,9,8,night).b(0,53,z,103,4,10,slate)
    g.b(0,50,z,36,2,3,j%2===0?amber:dim)
  }
  g.b(0,7,-60,97,3,7,blue).b(0,9,-59,90,2,3,mint)
  for(let i=-2;i<=2;i++)g.add(desk,i*17,1,-42)
  // Chart dais. Luminous tracks above this are projection light, the
  // suspended silhouettes, pylons and arrays are all cubic cells.
  for(const [y,r,h,id] of [[1,27,3,ink],[3,25,2,blue],[5,23,3,night],[7,22,2,dim],
    [9,21,3,ink],[11,19,2,slate],[12,18,2,teal]])g.port(1,[0,y,-4],h,r,r,r,id,.5)
  g.annulus(0,13,-4,20,20,3,3,night)
  g.annulus(0,14,-4,18,18,1,1,dim)
  g.annulus(0,11,-4,22,22,2,3,steel)
  g.port(1,[0,14,-4],1,13,13,1,M.display)
  for(const s of sides){
    g.b(21*s,9,-4,6,16,9,slate).b(s*21,12,-4,5,14,7,night)
    g.b(21*s,19,-4,6,2,6,ochre).b(s*21,18,0,3,4,1,amber)
    g.b(21*s,35,-4,3,24,4,ink)
    g.b(21*s,32,-1,2,10,2,dim)
    g.b(21*s,39,-4,6,5,6,blue)
    g.b(21*s,24,-4,4,4,6,teal)
    g.b(21*s,23,-3,2,3,6,lamp)
    for(let i=0;i<3;i++)g.add(desk,s*(9+16*i),i*2,34+i*4)
  }
  g.port(1,[0,49,-4],7,22,22,5,night,.54)
  g.port(1,[0,45,-4],2,21,21,2,dim,.54)
  g.port(1,[0,48,-4],2,23,23,2,blue,.54)
  for(let i=0;i<16;i++){
    const a=i*TAU/16,x=round(22*cos(a)),z=round(22*sin(a))-4
    g.b(x,7,z,4,8,4,night)
    g.b(x,10,z,3,4,3,slate)
    g.b(x,13,z,3,2,3,i%4===0?amber:dim)
    g.b(x,3,z,5,4,5,steel)
  }
  for(const s of sides){
    g.b(52*s,28,-62,6,41,8,slate)
    g.b(48*s,27,-61,2,36,3,dim)
    g.b(44*s,5,-49,17,6,14,blue)
    g.b(42*s,12,-48,8,3,4,teal)
    g.b(42*s,14,-48,6,1,3,lamp)
  }
  const pane=glass.mesh(root,photonicGlass(mat))
  pane.renderOrder=1
  g.mesh(root,mat)
  const holo=group(root,0,20,-4)
  const leader=new Grid()
  leader.b(0,0,0,4,2,13,M.display).b(0,1,1,3,2,6,teal)
  leader.b(0,2,3,3,1,2,M.glyph)
  leader.b(0,2,-2,1,1,5,dim)
  leader.port(2,[0,0,7],1,3,3,1,M.glyph)
  leader.b(0,0,7,2,2,1,cyan)
  for(const s of sides) {
    leader.b(s*3,0,1,2,2,8,M.display).b(s*2,0,-6,1,2,6,cyan)
    leader.b(s*4,0,3,2,1,6,mint)
    leader.b(s*3,1,-2,1,1,2,lamp)
  }
  const hologram=photonicGlass(mat,true)
  leader.mesh(holo,mat)
  const blip=new Grid().b(0,0,0,1,1,4,cyan).b(0,0,1,3,1,2,mint).b(0,1,0,1,1,1,lamp).geometry()
  const scout=new Grid().b(0,0,0,1,1,5,cyan).b(0,0,1,5,1,1,mint).b(0,1,1,1,1,1,amber).geometry()
  const contacts=[]
  for(const s of sides)for(let i=0;i<7;i++){
    const dot=mesh(holo,i%3===1?scout:blip,hologram,s*(8+i%3*3),i%4-1,(i-3)*3)
    contacts.push(dot)
  }
  const signals=[]
  for(let i=0;i<5;i++){
    const marker=new Grid().b(0,0,0,2,2,2,amber)
    if(i===2)marker.port(2,[0,0,0],1,3,3,1,hot)
    signals.push(marker.mesh(holo,hologram,-10+i*5,3,-13-2*(i%2)))
  }
  const wing=[]
  for(const [isGuard,x,y,z] of [[1,-160,36,-408],[0,151,55,-527],[1,317,-29,-803],[0,-323,84,-938],[1,20,120,-1450]]){
    const ship=mesh(root,isGuard?geos.g:geos.s,mat,x,y,z)
    ship.rotation.y=1.16
    wing.push({ship,x,y,z,isGuard})
  }
  return (t,fx,light)=>{
    light.point(0,v(0,20,-4),40,1.37,turquoise)
    light.point(1,v(-33,29,8),35,.84,aqua)
    light.point(2,v(33,29,8),35,.84,aqua)
    light.point(3,v(9,24,-60),83,1.4,frost)
    holo.rotation.set(.19+.056*sin(t),-.62+(t-25)*.324,.083*cos(t*.75),'YXZ')
    holo.position.y=21.6+.75*sin(t*2.2)
    for(const [i,signal] of signals.entries()){
      signal.position.z=-16+(t-26)*.48-1.6*(i%2)
      signal.position.y=1+1.5*sin(t+i)
    }
    holo.updateMatrixWorld()
    for(const [i,contact] of contacts.entries()){
      contact.position.y=i%4-2+sin(t*1.7+i)*1.25
      contact.position.z=((i%7)-3)*3+cos(t*2.3+i)*1.35
      const p=contact.getWorldPosition(v())
      fx.line(p,v(p.x,13,p.z),.097,aqua,.84)
      fx.dot(p,.92,frost,1.21)
      const end=contact.localToWorld(v(.3,0,5+2*sin(i+t*3)))
      fx.line(p,end,.16,turquoise,2.25,.04)
    }
    for(let j=0;j<4;j++)fx.ring(v(0,14.2+j*1.1,-4),Y,7+j*4,.165,j===2?gold:aqua,1.5,70,t*.33+j,t*.33+j+5.04)
    fx.ring(v(0,21,-4),v(.4*sin(t),1,.35).normalize(),18,.18,aqua,2.)
    fx.dot(v(0,17,-4),14,aqua,.10,1.55)
    for(let i=0;i<48;i++){
      const a=TAU*i/48, c=cos(a),s=sin(a)
      fx.line(v(17*c,14.5,-4+17*s),v((i%4?17.6:18.3)*c,14.5,-4+(i%4?17.6:18.3)*s),.128,i%4?turquoise:gold,1.77)
    }
    const az=t*1.53
    for(let i=0;i<12;i++) {
      const a=az-i*.026
      fx.line(v(0,14.8,-4),v(17*cos(a),14.8,-4+17*sin(a)),.31,turquoise,i===0?1.78:.17)
    }
    for(const {ship,x,y,z,isGuard} of wing){
      ship.position.set(x+13*(t-29),y+11*sin(t*.56),z-29*(t-29))
      exhaust(fx,ship,isGuard?guardJets:scoutJets,t,0)
    }
  }
}

export function reactor(root,mat) {
  const g=new Grid(),levels=[-114,-77,-39,0,39,77,114]
  for(const s of sides) {
    g.b(0,s*130,0,256,10,256,ink)
    g.b(128*s,0,0,8,259,257,night)
    g.b(0,0,128*s,257,259,8,night)
    g.port(1,[0,121*s,0],8,109,109,19,slate,.53,2)
    g.annulus(0,118*s,0,93,93,4,5,mint,2)
    g.port(1,[0,s*117,0],12,64,64,54,blue,.63,2)
    g.port(1,[0,s*109,0],7,56,56,20,ink,.56,2)
    g.port(1,[0,s*106,0],4,49,49,3,amber,.56)
  }
  for(const y of levels){
    g.annulus(0,y,0,170,170,68,7,slate,2)
    g.annulus(0,y-3,0,113,113,12,8,ink,2)
    g.annulus(0,y-6,0,110,110,10,3,dim,2)
    g.annulus(0,y+2,0,104,104,5,4,steel)
    g.annulus(0,y+5,0,104,104,3,3,brass)
    g.annulus(0,y+10,0,106,106,2,2,blue,2)
    for(let j=0;j<40;j++)g.b(cos(j*TAU/40)*105,y+7,sin(j*TAU/40)*105,3,7,3,blue)
    for(let a=-108;a<114;a+=24)for(const s of sides){
      const p=new Grid()
      p.b(a,y+19,s*122,19,26,7,ink)
      p.b(a,y+15,s*119,14,13,4,blue)
      p.b(a,y+20,s*115,11,3,4,dim)
      p.b(a,y+12,s*116,7,6,4,night)
      p.b(a+6,y+28,s*117,4,6,3,a%3===0?amber:dim)
      g.add(p);g.add(p,0,0,0,[3,2,1])
    }
  }
  for(let i=0;i<12;i++){
    const a=(i+.5)*TAU/12, x=108*cos(a),z=108*sin(a)
    g.b(x,0,z,16,249,16,night)
    g.b(x*.955,0,z*.955,11,249,11,steel)
    g.b(x*.899,0,z*.899,5,249,5,ink)
    for(const y of levels){
      g.b(x*.956,y-8,z*.956,18,15,17,slate)
      g.b(x*.89,y-7,z*.89,8,8,8,i%2===0?saffron:teal)
      g.b(x*.88,y+18,z*.88,3,16,3,i%2===0?amber:mint)
    }
  }
  // Open quadrant towards the tracking crane, trusses on the other sides.
  for(const y of [-78,0,78]){
    for(const s of sides) {
      const arm=new Grid()
      for(let i=0;i<10;i++){
        const x=s*(42+i*8)
        arm.b(x,y,0,8,10+i,15,slate)
        arm.b(x,y-2,8,8,6,5,i%2===0?blue:ink)
        arm.b(x,y,10,8,2,3,M.cell)
        arm.b(x,y+6+i*.5,0,8,3,12,steel)
        if(i%4===0)arm.b(x,y,0,6,17+i,22,night)
      }
      g.add(arm)
      if(s===-1)g.add(arm,0,0,0,[3,2,1])
    }
  }
  // Inside the rotor array the solid runs neck down into five
  // stepped crystal lenses separated by visible gaps in the cage.
  g.port(1,[0,0,0],248,6,6,7,lamp)
  for(let i=-3;i<=3;i++) {
    const y=i*38
    for(let j=-15;j<=15;j++) {
      const r=round(18-abs(j)*.74)
      g.port(1,[0,y+j,0],1,r,r,r,M.cell,.83)
    }
    g.port(1,[0,y-17,0],4,17,17,6,night,.69)
    g.port(1,[0,y-19,0],2,16,16,5,cyan,.69)
    for(const s of sides) {
      g.b(0,y,s*21,4,17,3,ink).b(0,y,s*23,2,13,2,mint)
      g.b(s*21,y,0,3,17,4,ink).b(s*23,y,0,2,13,2,mint)
    }
  }
  for(const s of sides)for(const f of sides) {
    g.b(16*s,0,16*f,5,234,5,teal)
    g.b(17*s,0,17*f,5,224,5,night)
    g.b(19*s,0,19*f,2,213,2,dim)
  }
  for(let i=-3;i<=3;i++){
    const y=i*38-16
    g.port(1,[0,y,0],5,27,27,6,slate,.52)
    g.port(1,[0,y-3,0],2,27,27,4,cyan,.52)
  }
  g.mesh(root,mat)
  const drum=new Grid()
  drum.annulus(0,0,0,39,39,10,9,ink)
  drum.annulus(0,4,0,38,38,7,2,blue)
  drum.annulus(0,-5,0,39,39,9,3,blue)
  drum.annulus(0,-2,0,40,40,4,2,amber)
  drum.annulus(0,2,0,40,40,3,2,slate)
  drum.annulus(0,6,0,34,34,3,2,dim)
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    if(i%4===0)continue
    const x=round(cos(a)*39), z=round(sin(a)*39)
    drum.b(x,0,z,7,11,7,night)
    drum.b(x,6,z,6,3,6,steel)
    drum.b(x,-6,z,6,3,6,blue)
    if(i%2===0){
      drum.b(x,0,z,11,19,11,slate)
      drum.b(x,0,z,12,10,12,coal)
      drum.b(x,1,z,13,5,13,M.cell)
      drum.b(x,11,z,8,4,8,silver)
      drum.b(x,14,z,5,3,5,amber)
    } else drum.b(x,0,z,8,7,8,teal)
  }
  for(const s of sides){
    const lug=new Grid()
    lug.b(0,0,38*s,19,21,12,slate)
    lug.b(0,0,43*s,16,24,7,night)
    lug.port(2,[0,0,47*s],5,11,14,4,steel)
    lug.port(2,[0,0,48*s],4,7,10,2,ink)
    lug.port(2,[0,0,49*s],4,5,7,5,M.cell)
    for(const b of sides)lug.b(9*b,0,46*s,3,7,4,amber)
    lug.b(0,12,39*s,12,4,12,steel).b(0,-12,39*s,12,4,12,steel)
    drum.add(lug);drum.add(lug,0,0,0,[3,2,1])
  }
  const ring=drum.geometry(),rings=[]
  for(let i=-2;i<=2;i++)rings.push(mesh(root,ring,mat,0,39*i+13,0))
  const bands=new Grid().port(1,[0,0,0],2,23,23,2,M.cell,.82).geometry()
  const vane=new Grid()
  for(const s of sides){
    vane.b(0,0,49*s,14,14,7,ink)
    vane.b(0,0,52*s,10,11,4,slate)
    vane.b(0,0,55*s,8,4,3,amber)
    vane.b(0,0,45*s,11,9,4,steel)
    vane.b(0,0,42*s,7,6,3,mint)
    for(const j of sides){
      vane.b(10*j,0,48*s,8,6,5,slate)
      vane.b(15*j,0,47*s,6,4,4,teal)
      vane.b(19*j,0,45*s,4,3,3,dim)
    }
  }
  const rotor=vane.geometry()
  const clamps=Array.from({length:4},(_,i)=>mesh(root,rotor,mat,0,i*39-46,0))
  const pulses=Array.from({length:8},()=>mesh(root,bands,mat))
  return (t,fx,light)=>{
    for(const [i,ring] of rings.entries()) {
      ring.rotation.set(.088*cos(t*1.2+i),t*(i%2===0?.52:-.39)+i*.5+.41,.14*sin(t*.91+i*5))
      ring.position.y=(i-2)*39+12+2.6*sin(t*1.3+i*2)
    }
    for(const [i,c] of clamps.entries()){
      c.rotation.y=(i%2===0?1:-1)*t*.36+i*1.37
      c.rotation.x=.063*cos(t+i)
      c.position.y=i*39-46+2*sin(t*1.7+i)
      light.point(i,v(0,c.position.y,0),82,2.7+sin(t*3.1+i),aqua)
      fx.ring(c.position,Y,49,.5,turquoise,.65,72)
    }
    for(const [i,p] of pulses.entries()) {
      p.position.y=(t*55+i*29)%232-116;p.rotation.y=t*.7
    }
    for(let i=0;i<5;i++){
      let prev=v()
      for(let j=0;j<=120;j++) {
        const y=j*1.85-111, a=(y*.091+t*1.76)*(i%2===1?-1:1)+i*TAU/5
        const r=21.5+2.4*sin(y*.13+5*i-t*2.36)
        const p=v(r*cos(a),y,r*sin(a))
        if(j)fx.line(prev,p,i===0?.84:.43,i%2===1?turquoise:frost,1.45+1.16*sin(y*.12-t*5))
        prev=p
      }
    }
    for(let j=0;j<=8;j++) {
      const y=-105+26*j, a=t*.65+j
      fx.ring(v(0,y,0),v(.17*sin(a),1,.18*cos(a)).normalize(),25,.93,turquoise,2.1,70,a,a+4.2)
      fx.dot(v(0,y,12),47,aqua,.18+.05*sin(a*4.))
    }
    for(const x of [-1,1])for(const y of [-78,0,78]){
      const p=(t*43+y)%73
      fx.dot(v(x*(35+p),y,13),6,frost,1.5)
    }
  }
}
export function conduit(root,mat){
  const g=new Grid(),jaws=[]
  for(const s of sides){
    g.b(s*54,0,0,7,80,382,ink)
    g.b(0,s*39,0,108,6,382,night)
    g.b(0,s*35,0,34,5,372,coal)
    g.b(0,s*32,0,4,3,372,M.hall)
    for(const a of sides) {
      g.b(s*17,a*34,0,14,11,368,slate)
      g.b(s*18,a*29,0,7,3,368,ink)
      g.b(s*18,a*28,0,3,3,368,dim)
    }
  }
  const claw=new Grid()
  claw.b(0,0,0,12,15,9,night).b(3,0,0,9,12,13,steel)
  claw.b(1,0,0,8,10,15,slate).b(6,0,0,5,7,13,saffron)
  claw.b(9,0,0,3,4,11,M.hall)
  claw.b(4,0,8,6,7,2,ink).b(4,0,9,4,3,1,hot)
  const clawGeo=claw.geometry()
  for(let i=0;i<11;i++){
    const z=167-i*32
    for(const s of sides){
      g.b(s*48,0,z,12,65,24,slate)
      g.b(s*40,0,z,14,58,21,ink)
      g.b(s*33,0,z,7,52,13,copper)
      g.b(s*30,0,z,7,46,9,M.hall)
      g.b(s*28,0,z,4,41,4,M.hall)
      for(const j of sides) {
        g.b(s*37,0,z+j*9,14,56,6,blue)
        g.b(s*29,0,z+j*11,6,52,6,night)
        g.b(s*26,0,z+j*11,3,44,3,steel)
        g.b(s*25,1,z+j*11,2,29,2,j===1?dim:brass)
        g.b(s*38,j*23,z,24,11,22,ink)
        g.b(s*32,j*26,z,15,7,22,pearl)
        g.b(s*28,j*21,z,9,4,23,steel)
        g.b(s*39,j*16,z+14,8,12,3,dim)
        g.b(s*10,j*34,z,6,5,24,steel)
        g.b(s*11,j*31,z,3,2,12,dim)
        const arm=mesh(root,clawGeo,mat,s*34,j*11,z+2)
        if(s===1)arm.rotation.y=Math.PI
        jaws.push({arm,i,s,j})
      }
      for(let j=-2;j<=2;j++){
        g.b(s*28,7*j,z,10,3,17,j?night:slate)
        g.b(s*23,7*j,z,3,2,13,j?blue:brass)
        g.b(s*22,7*j,z+2,3,1,8,j?M.hall:amber)
      }
      g.b(s*30,0,z+12,12,31,5,night)
      g.b(s*30,0,z+15,7,22,3,slate)
      for(let j=-1;j<=1;j++)g.b(s*30,6*j,z+17,4,3,2,j===0?amber:dim)
    }
    if(i%2===0){
      g.port(2,[0,0,z+14],8,48,39,9,slate,.69,2)
      g.port(2,[0,0,z+18],5,43,35,6,ink,.69)
      g.port(2,[0,0,z+21],2,40,32,3,brass,.69)
      g.port(2,[0,0,z+22],2,38,30,1,dim,.69)
    }
  }
  // Recessed throat at the end of the loading tracks. The stepped
  // open centre echoes the full-size aperture in the prow.
  g.b(0,0,-192,109,79,5,ink)
  for(const [z,r,w,id] of [[-161,50,7,ink],[-162,45,3,brass],[-163,42,7,slate],[-165,38,4,night],
    [-166,35,3,steel],[-168,32,2,M.hall],[-170,30,4,coal],[-172,27,4,copper],[-174,24,3,night],
    [-176,22,2,amber],[-178,20,2,brass],[-180,18,4,ink],[-183,15,3,steel],
    [-185,13,2,M.hall],[-187,11,5,teal],[-189,9,9,M.hall],[-188,5,5,lamp]]){
    g.port(2,[0,0,z],4,r,r,w,id)
  }
  for(const x of sides)for(const y of sides){
    for(let j=0;j<5;j++){
      const a=j*4+7,b=34-j*4
      g.b(x*a,y*b,-160,5,5,6,blue)
      g.b(x*a,y*b,-157,3,3,3,j%2===0?ink:steel)
      g.b(x*a,y*b,-155,2,1,1,j%2===0?amber:dim)
      g.b(x*(a-2),y*(b-2),-163,3,3,4,coal)
      g.b(x*(a-3),y*(b-3),-165,2,2,3,M.hall)
    }
    for(let j=0;j<4;j++){
      const a=5+j*3,b=20-j*3
      g.b(x*a,y*b,-171,3,3,4,blue)
      g.b(x*a,y*b,-169,2,2,1,j%2===0?hot:brass)
    }
  }
  for(const s of sides){
    const fin=new Grid()
    fin.b(s*38,0,-164,11,9,22,ink)
    fin.b(s*35,0,-155,7,7,10,slate)
    fin.b(s*35,0,-150,5,3,3,brass)
    fin.b(s*34,0,-148,2,2,2,amber)
    fin.b(s*30,0,-161,4,4,13,copper)
    fin.b(s*28,0,-165,3,2,9,hot)
    g.add(fin);g.add(fin,0,0,0,[2,1,3])
  }
  g.mesh(root,mat)
  const cart=new Grid()
  cart.b(0,0,0,6,5,14,night).b(0,0,0,5,6,11,hot).b(0,0,1,3,7,7,lamp)
  cart.port(2,[0,0,6],3,5,5,2,blue)
  cart.port(2,[0,0,7],2,3,3,4,M.hall)
  const geo=cart.geometry(),cars=[]
  for(const s of sides)for(const j of sides)for(let k=0;k<6;k++){
    cars.push({obj:mesh(root,geo,mat,12*s,21*j),k,s,j})
  }
  return (t,fx,light)=>{
    for(const {arm,i,s,j} of jaws) {
      const a=.5+.5*cos((t-39)*4.1-i*1.72)
      arm.position.x=(37-10*a)*s
      arm.position.y=(13-7*a)*j
    }
    for(const {obj,k,s,j} of cars) {
      const z=177-(((t-37)*81+k*59+s*2+j*4)%354)
      obj.position.z=z
      fx.line(obj.position,obj.position.clone().add(v(0,0,22)),4,gold,1.8,.1,1.1)
    }
    const surge=smooth(44.2,45.98,t)
    fx.dot(v(0,0,-172),27,gold,.41+.47*surge)
    const hue=gold.clone().lerp(turquoise,surge*.94)
    for(let j=0;j<4;j++){
      const a=j*TAU/4+t*.91
      const r=14+2.4*cos(t*2.5)
      fx.ring(v(0,0,-175),Z,r,.55,hue,1.31+surge*.9,22,a,a+1.05)
      const at=v(cos(a)*r,sin(a)*r,-175)
      fx.dot(at,3.2,hue,2.6)
    }
    light.point(5,v(0,0,-166),45,.85+surge*2.24,hue)
    for(let i=0;i<4;i++){
      let z=170-((t-38)*79+i*89)%356
      light.point(i,v(0,0,z),51,1.6,gold)
      for(let j=0;j<4;j++){
        const a=j*TAU/4+t*2
        const p=v(5*cos(a),5*sin(a),z)
        fx.line(p,p.clone().add(v(0,0,20)),1.42,sunlit,1.91,.06,1.05)
        fx.dot(p,5,gold,.93)
      }
    }
    const z=119-(t-39.6)*43.4
    const p=v(4*cos(t-40),2*sin(t*1.8),z)
    light.point(4,p,54,3.4,gold)
    fx.dot(p,9,gold,1.2)
    fx.dot(p,3.2,frost,3.3)
    fx.line(p,p.clone().add(v(0,0,16)),1.8,sunlit,2.09,.09,1.21)
    for(let j=0;j<2;j++){
      const a=t*3.+j*Math.PI
      fx.ring(p,Z,5,.57,gold,2.1,30,a,a+2.71)
    }
  }
}
