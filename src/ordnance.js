import { T, v, X,Y,Z,TAU, sin,cos,exp,clamp,round,min,max,aimX,phase,mix,smooth,ramp,windowed } from './math.js'
import { mesh } from './grid.js'
import { missile,launchSockets,pulseStations,guardSockets } from './ships.js'
import { pose,picketIndex } from './fleet.js'
import { target,targets } from './rocks.js'
import { aqua,frost,turquoise,gold,lavender,red,sunlit } from './media.js'
export const charging=t=>windowed(t,46.07,49.02,51.46,52.12)
function fireMain(t,fx,light){
  if(t<46||t>53.6)return
  const a=charging(t), muzzle=v(499,0,0)
  const b=windowed(t,49.08,49.21,51.81,52.27)
  const front=smooth(49.08,49.49,t)
  const contact=target(0,t).addScaledVector(X,-targets[0].r*.92)
  const ignition=windowed(t,48.99,49.18,49.29,49.67)
  const swell=a*(.91+.09*sin(t*31))
  // Two intertwined arcs carry the travelling spark out of the bore.
  for(const s of [-1,1]){
    let previous
    for(let i=0;i<=28;i++){
      const u=i/28,r=(10+21*sin(Math.PI*u))*(1-.8*u*u)
      const theta=u*3.45-t*4.81
      const p=v(434+73*u,s*r*cos(theta),s*r*sin(theta))
      if(i)fx.line(previous,p,1.82,frost,2.51*a*a)
      previous=p
    }
  }
  for(let i=0;i<4;i++){
    const u=(t*1.15+i*.25)%1
    const p=v(578-81*u,0,0)
    const r=(1-u)*68+7
    const theta=t*1.3+i*2.73
    for(const bias of [0,Math.PI])
      fx.ring(p,X,r,1.96,aqua,a*sin(Math.PI*u)*1.51,39,theta+bias,theta+bias+2.79)
  }
  for(let i=0;i<93;i++){
    const theta=i*2.3999+t*.37
    const u=(t*.92+i*.389)%1
    const k=(1.-u)*107
    const p=muzzle.clone().addScaledVector(v(.77*sin(i)*.9+.28,sin(theta),cos(theta)),k)
    fx.line(p,p.clone().lerp(muzzle,.23),1.41,turquoise,a*u*3,.31)
    fx.dot(p,1.05,frost,a*sin(u*Math.PI)*2.7)
  }
  fx.dot(muzzle,78*swell,turquoise,swell*2.1)
  fx.dot(muzzle,31*swell,frost,7*swell)
  fx.dot(muzzle,(11+ignition*17)*a,aqua,2*swell,13)
  fx.dot(muzzle,168, turquoise,ignition*.63)
  light.point(0,muzzle,234,swell*4+ignition*6,turquoise)
  if(front>0){
    const p=muzzle.clone().addScaledVector(X,smooth(51.92,52.36,t)*693)
    const q=muzzle.clone().lerp(contact,front).addScaledVector(X,14+smooth(51.12,52.51,t)*406)
    const r=b*(10+sin(t*36)*.81+cos(t*17)*1.23)
    if(r>0&&p.x<q.x){
      fx.line(p,q,3.86*r,aqua,.33*b)
      fx.line(p,q,1.79*r,aqua,2.15*b)
      fx.line(p,q,.83*r,frost,6.7*b)
      fx.dot(p,r*3,aqua,b*1.7)
      fx.dot(q,r*3,frost,4.5*b)
      for(let arm=0;arm<3;arm++){
        let prev
        for(let j=0;j<=36;j++){
          const f=j/36,u=t*7.35-f*8+arm*TAU/3
          const g=p.clone().lerp(q,f).add(v(0,sin(u)*r*1.17,cos(u)*r*1.17))
          if(j)fx.line(prev,g,1.23*b,aqua,2.06*b)
          prev=g
        }
      }
      for(let i=0;i<24;i++){
        const w=(t*1.84+i*.379)%1
        const u=i*2.7+t*1.9
        const v0=p.clone().lerp(q,w).add(v(0,r*1.34*sin(u),r*1.34*cos(u)))
        fx.line(v0,v0.clone().addScaledVector(X,min(31+(i%5)*15,q.x-v0.x)),.86,frost,b*2.5)
      }
    }
    const heat=windowed(t,49.42,49.58,51.68,52.44)
    if(heat>0){
      light.point(1,contact,207,heat*10,gold)
      light.point(2,contact.clone().addScaledVector(X,-40),112,heat*5,aqua)
      fx.dot(contact,106,gold,heat*1.92)
      fx.dot(contact,47,sunlit,heat*4.)
      fx.dot(contact,7,frost,heat*1.16,12)
      for(let i=0;i<79;i++){
        const u=(t*1.61+i*.61803)%1
        const a=i*2.4,g=sin(i*2.63)
        const d=v(-.32+.54*g,cos(a),sin(a)).normalize()
        const p=contact.clone().addScaledVector(d,u*(76+38*g))
        const strength=heat*(1.-u)*u
        fx.line(p,p.clone().addScaledVector(d,-9-8*g),1.3,gold,strength*10,.1,.87)
        fx.dot(p,1.9,sunlit,strength*10.)
      }
      for(let i=0;i<3;i++){
        const u=(t*1.68+i/3)%1
        fx.ring(contact.clone().addScaledVector(X,-19*u),X,84*u+13,1.23,gold,heat*(1-u)*.63)
      }
    }
  }
}
function endPoint(which,time,k,intensity=1){
  const p=target(which,time)
  const d=v(-.97,.47*sin(k*4.39),.24+.39*cos(k*1.83)).normalize()
  return p.addScaledVector(d,targets[which].r*.81*intensity)
}
function gunFrame(type,i,t){
  const burst=type===2
  const p=v(...(burst?guardSockets:pulseStations)[i])
  const f=burst?pose(0,t):null
  const angle=burst?new T.Quaternion().setFromEuler(f.rotation):new T.Quaternion()
  const base=burst?p.applyQuaternion(angle).add(f.origin):p
  const dir=target(type,t+.67).sub(base).addScaledVector(Y,burst?-12:-19).normalize()
  const q=new T.Quaternion().setFromUnitVectors(X,dir)
  return {base,q,local:angle.invert().multiply(q)}
}
function salvos(){
  const events=[]
  for(const type of [1,2]){
    const burst=type===2
    const guns=burst?[0,1]:[7,3,8,4,9]
    for(const [slot,i] of guns.entries()){
      const count=burst?38:6
      for(let j=0;j<count;j++){
        const k=slot*count+j
        const start=burst?57.52+slot*.034+j*.056+Math.floor(j/9)*.093:
          53.39+[0,.058,.164,.207,.286][slot]+j*.355+Math.floor(j/3)*.22
        const flight=burst?.52+.029*slot:[.802,.721,.666,.623,.531][slot]
        const time=start+flight
        const {base,q}=gunFrame(type,i,start)
        const muzzle=v(burst?37:48,burst?12:19,burst?(j%2?5:-5):0).applyQuaternion(q).add(base)
        const hit=endPoint(type,time,k)
        // Alternate batteries bite into opposite shoulders of the target.
        hit.y+=(slot%2?-1:1)*(burst?4.2:10.2)
        hit.z+=(slot%2?-1:1)*(burst?2.7:7.4)
        events.push({type,i,slot,barrel:j%2,start,time,flight,muzzle,hit,dir:hit.clone().sub(muzzle).normalize()})
      }
    }
  }
  return events
}
function fireGuns(t,fx,light,fleet,events) {
  const targetHeat=[0,0,0]
  for(const type of [1,2]){
    let burst=type===2,guns=burst?fleet.point:fleet.pulse
    const w=burst?windowed(t,56.75,57.57,60.53,61.47):windowed(t,51.5,53.38,56.8,59)
    for(let i=0;i<guns.length;i++) {
      const gun=guns[i];gun.quaternion.identity()
      for(const tube of gun.children)tube.position.x=0
      if(w>0)gun.quaternion.slerp(gunFrame(type,i,t).local,w)
    }
  }
  for(const event of events) {
    const {type,i,slot,barrel,start,time,flight,muzzle,hit,dir}=event
    const burst=type===2
    const dt=t-start
    if(dt<-.22||dt>flight+.42)continue
    const c=burst?gold:lavender
    if(dt>0){
      const tube=burst?fleet.point[i].children[barrel]:fleet.pulse[i].children[0]
      const kick=burst?windowed(dt,0,.021,.029,.109):windowed(dt,0,.048,.069,.298)
      tube.position.x-=kick*(burst?3.3:5.7)
    }
    const flash=burst?windowed(dt,-.014,0,.034,.079):windowed(dt,-.16,-.01,.038,.172)
    fx.dot(muzzle,burst?15:20,c,(burst?4.4:3.1)*flash)
    fx.dot(muzzle,burst?4:8,frost,2.75*flash)
    if(burst&&flash>.05){
      const after=exp(-max(0,dt)*36)*flash
      fx.line(muzzle,muzzle.clone().addScaledVector(dir,21),4.1,gold,after*6,.07,1.44)
      if(dt>0)fx.dot(muzzle,2.4,sunlit,after*1.9,11)
    }
    if(flash>.01){
      light.point(slot,muzzle,burst?73:97,(burst?8:4.9)*flash,c)
      if(!burst)fx.ring(muzzle,dir,7+max(0,dt)*86,1.45,c,2*flash,42)
    }
    const u=clamp(dt/flight)
    if(dt>0&&dt<flight){
      const p=muzzle.clone().lerp(hit,u)
      const tip=p.clone().addScaledVector(dir,-min(burst?18:49,p.distanceTo(muzzle)))
      if(burst) {
        fx.line(p,tip,1.58,gold,5.81,.93,.6)
        fx.line(p,tip,.63,sunlit,6.8,.37)
        fx.dot(p,2.56,gold,2.95)
      }else {
        fx.line(p,tip,6.6,c,3.41,.23,1.21)
        fx.line(p,tip,3.47,frost,4.4,.12,1.68)
        fx.dot(p,11,c,1.86)
        fx.dot(p,4.7,frost,4.7)
      }
    }
    const age=t-time
    if(age>=0){
      let a=exp(-age*(burst?14:8.3))
      targetHeat[type]=max(targetHeat[type],a)
      fx.dot(hit,burst?18:28,c,(burst?4.5:3.5)*a)
      fx.dot(hit,burst?7:12,sunlit,4.24*a)
      for(let j=0;j<(burst?8:16);j++){
        const n=sin(j*2.7+i+time)
        const d=v(-.77+.92*n,cos(j*1.56+i+time),sin(j*17.4+time)).normalize()
        const p=hit.clone().addScaledVector(d,age*(123+67*n))
        fx.line(p,p.clone().addScaledVector(d,-9),burst?.78:1.16,gold,3.52*exp(-age*(burst?9:5.9)),.06,.76)
      }
    }
  }
  for(let type=1;type<=2;type++)if(targetHeat[type]>0)
    light.point(type+4,endPoint(type,t,0),type===1?123:91,7.15*targetHeat[type],type===1?lavender:gold)
}
function salvoPath(i) {
  const start=61.64+[0,.49,1.04,1.56,.21,.75,1.31,1.84][i]
  const end=64.84+.25*(start-61.64)*2.5
  const {origin,rotation}=pose(picketIndex,start)
  const q=new T.Quaternion().setFromEuler(rotation)
  const p=v(...launchSockets[i]).applyQuaternion(q).add(origin)
  const hit=endPoint(3,end,i+2)
  const arc=v(0,[108,13,79,-3,2,119,37,86][i],cos(i*1.5)*86+(i<4?-91:43))
  const eject=v(1,.25,0).applyQuaternion(q)
  function at(t){
    const u=clamp((t-start)/(end-start))
    const cruise=u*(.25+.75*u)
    const altitude=sin(Math.PI*u)*(.12+.88*smooth(.01,.42,u))
    const point=p.clone().lerp(hit,cruise).addScaledVector(arc,altitude)
      .addScaledVector(eject,27*sin(Math.PI*ramp(0,.62,u))*(1-u))
      .addScaledVector(Y,11*smooth(0,.24,t-start)*(1-u))
    const dt=max(0,t-start)
    if(dt<.32){
      const f=pose(picketIndex,start+dt)
      const moving=v(...launchSockets[i]).add(v(71*dt,11*smooth(0,.24,dt),0))
      moving.applyEuler(f.rotation).add(f.origin)
      point.lerp(moving,1-smooth(.127,.32,dt))
    }
    return point
  }
  return {start,end,at,hit,q}
}
export function artillery(root,mat,fleet,light) {
  const events=salvos()
  const geometry=missile().geometry()
  const missiles=launchSockets.map((xyz,i)=>({obj:mesh(root,geometry,mat),xyz,...salvoPath(i)}))
  for(let i=0;i<targets.length;i++){
    const m=targets[i]
    light.periods[i].set(m.hit,m.break,[.231,.86,1.18,.38][i],[1,.73,.47,1.06][i])
  }
  return (t,fx)=>{
    for(let i=0;i<targets.length;i++){
      let p=target(i,t)
      light.strikes[i].set(p.x,p.y,p.z,targets[i].r)
    }
    fireMain(t,fx,light)
    fireGuns(t,fx,light,fleet,events)
    for(const [i,{obj,xyz,start,end,at,hit,q}] of missiles.entries()){
      const returning=t>73.16
      obj.visible=t<end||returning
      if(t<start||returning) {
        obj.position.set(...xyz)
        // The next row only rises when the original one has cleared the scene.
        if(returning)obj.position.y-=9*(1-smooth(73.18+i*.12,74.38+i*.12,t))
        obj.position.applyQuaternion(fleet.scout.quaternion).add(fleet.scout.position)
        obj.quaternion.copy(fleet.scout.quaternion)
        continue
      }
      if(t>end+1.36)continue
      const dir=at(t+.01).sub(at(t-.01)).normalize()
      obj.position.copy(at(t))
      const dt=t-start,fade=smooth(end+1.36,end,t)
      aimX(obj,dir)
      obj.quaternion.slerp(q,1-smooth(.154,.435,dt))
      const flare=windowed(dt,0,.08,.21,.53)
      fx.dot(at(start),17,gold,1.94*flare)
      if(flare>.02)light.point(i%4,at(start),74,flare*3.8,gold)
      if(dt>.205&&t<end){
        const behind=v(-1,0,0).applyQuaternion(obj.quaternion)
        const engine=obj.position.clone().addScaledVector(behind,15)
        const tail=engine.clone().addScaledVector(behind,28)
        const a=smooth(.205,.36,dt)
        fx.line(engine,tail,4.1,sunlit,4*a,.23,1.1)
        fx.dot(engine,11,gold,3*a)
        fx.dot(engine,5.7,frost,4*a)
      }
      const last=min(end,t)
      const first=max(start+.205,t-1.67)
      if(first<last) {
        let prev=at(first)
        for(let j=1;j<=38;j++){
          const tau=mix(first,last,j/38), next=at(tau)
          const a=clamp(1-(t-tau)/1.72)
          fx.line(prev,next,2.1+(1-a)*3.1,gold,a*a*1.74*fade)
          fx.line(prev,next,5+(1-a)*5.8,red,a*.24*fade)
          fx.line(prev,next,1.15,sunlit,a*a*1.74*fade)
          prev=next
        }
      }
      const age=t-end
      if(age>=0){
        const a=exp(-age*4.87)
        fx.dot(hit,59,gold,3.22*a)
        fx.dot(hit,29,sunlit,4.5*a)
        fx.ring(hit,v(-.59,.21,.78).normalize(),9+age*115,1.8,gold,1.51*a)
        light.point(i%4+4,hit,155,a*6,gold)
      }
    }
  }
}
