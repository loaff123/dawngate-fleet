import {T,v,sides,group,TAU,phase,sin,cos,mix,min,max,smooth,windowed,clamp,track,aimX,loopTime,X,Y,Z} from './math.js'
import { Grid,mesh } from './grid.js'
import { flagship, iris, escort, skiff, ciws, ciwsTube, pulseGun, pulseTube, pulseStations, guardSockets, mains, guardJets, scoutJets, skiffJets } from './ships.js'
import { jet, aqua, frost, shield } from './media.js'
import { inbound,traveler } from './camera.js'

// Coordinates at station keeping. The asymmetric second and third echelons
// pass either side of the opening lens path.
const guards=[
  [350,25,345],[-470,179,493],[-446,-170,361],[-692,341,52],[-663,-274,-129],
  [-493,290,-515],[-312,-388,-529],[112,218,-386],[20,-210,319],
  [-954,196,-513],[-872,-176,476],[-1070,160,-61],[-1160,-199,-322],
  [-623,419,-631],[-221,-409,-223],[-596,-89,702],[215,371,-71],
  [-1491,155,-672],[-1424,-525,155],[-936,331,732]
]
const scouts=[
  [630,-100,405],[453,410,484],[564,-341,-235],[689,273,-246],[860,-126,-403],
  [361,188,-777],[122,37,773],[47,-597,-817],[-395,312,-978],
  [-357,-340,855],[189,-241,614],[508,431,-616],[858,48,900],
  [-1122,312,-996],[-1641,-96,-855],[1052,283,-790]
]
const guardCount=guards.length
export const shipCount=guardCount+scouts.length
const largeField=v(656,253,324),guardField=v(119,68,89),scoutField=v(144,55,108)
export const fieldSize=i=>i<0?largeField:i<guardCount?guardField:scoutField
export function sidestep(t) {return windowed(t,39,48,65,74)}
export function boost(t,delay=0){return windowed(t-delay,72.2,76.4,80.5,85.8)}
export function pose(i,t){
  const guard=i<guardCount, index=guard?i:i-guardCount
  const [x,y,z]=guard?guards[index]:scouts[index]
  const a=phase(t),u=loopTime(t)
  const open=sidestep(t)
  const offset=windowed(u,72.,77,80.5,87)*(guard?-45:75)+
    100*(smooth(72+i%6*.42,78+i%6*.42,u)-smooth(77,83,u))
  const shift=i===0||i===guardCount?0:1
  const origin=v(x+sin(a*3+i*5.7)*16+offset,y+sin(a*2+i*3.43)*10+Math.sign(y)*open*34*shift,z+cos(a*2+i*8.71)*12+Math.sign(z)*open*113*shift)
  if(i===0)origin.y-=128*(1.-windowed(t,30,54,61,69))-57*windowed(t,6,11,12,15.8)
  if(i===1)origin.y+=144*windowed(u,69.4,73.5,76.2,81.8)
  if(i===26)origin.y-=95*windowed(u,67,71,73,78)
  if(i===24){
    origin.y+=193*windowed(t,43,47.5,53,62)
    origin.x+=114*windowed(u,64,69,75,81.1)
  }
  const rotation=new T.Euler(.027*sin(a*4+i*.77),.022*cos(a*3+i*2.6)-.021*open*Math.sign(z),.019*sin(a*2+i))
  return {origin,rotation}
}
export const picketIndex=guardCount
function fly(ship,path,t,dx=0,dy=0,dz=0){
  const p=v(...track(path,t)),d=v(...track(path,t+.025)).sub(v(...track(path,t-.025)))
  if(d.lengthSq()<.00001)d.copy(X)
  aimX(ship,d)
  ship.position.copy(p).add(v(dx,dy,dz))
  ship.rotateX(.09*sin(t*1.45+dx))
}
const launch=[
  [16.7,-30,-30,-125],[17.58,-30,-30,-125],[18.36,-47,-29,-125],
  [18.89,-56,-22,-115],[19.24,-58,-14,-91],
  [20,-58,-13,-29],[21.6,-58,-12,124],[22.9,-54,-9,245],[24.5,28,19,348],[27,213,64,389]
]
function leaveDock(boat,t,wing) {
  const u=t-(wing?.91:0)
  const [x,y,z]=track(launch,u)
  const lift=smooth(18.57,20.14,u)
  boat.position.set(x+(wing?lift:0),y+(wing?lift*2:0),z-(wing?50*(1-smooth(19.,22.4,u)):0))
  // Keep the craft level on its cradle, then turn inside the clear lane.
  const yaw=Math.PI*(1-.5*smooth(18.23,19.14,u))-.99*smooth(22.31,24.92,u)
  const pitch=.153*windowed(u,18.34,18.87,19.14,19.69)+.21*smooth(22.27,23.62,u)
  boat.rotation.set(.107*sin(3.1*u)*lift,-yaw,pitch,'YZX')
}
const lead=[
  [-5,-1292,98,450],[0,-688,98,311],[2,-492,69,277],[4.6,-277,36,268],
  [7,-29,61,279],[12,536,113,273],[17.4,1151,135,318]
]
export function exhaust(fx,body,jets,t,b,scale=1,details=false){
  const forward=v(-1,0,0).applyQuaternion(body.quaternion)
  for(let j=0;j<jets.length;j++){
    const [x,y,z,r]=jets[j]
    const point=v(x-1,y,z).applyQuaternion(body.quaternion).add(body.position)
    const w=(.97+.035*sin(phase(t)*49+j)+.02*cos(phase(t)*111+j))
    const length=(r*(5.2+11.7*b)+6)*w*scale
    const beam=details?r*(.62+.29*b):r*(.87+.34*b)
    const gain=details?.59+.63*b:r<4?.49+.33*b:.66+.95*b
    jet(fx,point,forward,beam,length,gain)
    if(details){
      for(let m=0;m<7;m++){
        const a=m*TAU/7+x*.027
        const radial=v(0,cos(a),sin(a))
        const p=point.clone().addScaledVector(radial,r*.71)
        const z=point.clone().addScaledVector(forward,length*(.57+.27*sin(a+phase(t)*33)))
        fx.line(p,z,r*.1,aqua,.45+b*.245,r*.032,1.21)
        const u=(phase(t)*52/TAU+m*.31+x*.4+781)%1
        const pos=p.lerp(z,u)
        fx.line(pos,pos.clone().addScaledVector(forward,r*.47),r*.045,frost,.42*(1.-u),.08)
      }
    }
    if(details)for(let k=0;k<24;k++){
      const a=2.4*k+j
      const u=(phase(t)*37/TAU+k*.381+j*.46+739+x*.142)%1
      const q=point.clone().add(v(0,cos(a),sin(a)).multiplyScalar(r*(.79+.22*sin(a*5)+u*.11)))
      q.addScaledVector(forward,u*length)
      fx.line(q,q.clone().addScaledVector(forward,length*.086),.26+.2*b,aqua,(1-u)*(.55+.96*b),.04,.86)
    }
  }
}
export function makeFleet(root,material) {
  const flagshipRoot=group(root)
  const flag=flagship().mesh(flagshipRoot,material)
  const leaves=[]
  const jaw=iris()
  for(const y of sides)for(const z of sides){
    const shape=new Grid().add(jaw,0,0,0,[1,y*2,z*3])
    leaves.push({o:shape.mesh(flagshipRoot,material),y,z})
  }
  const shieldMain=shield(flagshipRoot,fieldSize(-1),0)
  const signature=(body,radius)=>{
    const state=new T.Vector4(radius,0,0,0)
    body.traverse(obj=>{if(obj.isMesh&&obj.material===material)obj.userData.drive=state})
    return state
  }
  const cannon=pulseGun().geometry(), rotary=ciws(false).geometry()
  const long=pulseTube().geometry(),short=ciwsTube().geometry()
  const pulse=pulseStations.map(p=>mesh(flagshipRoot,cannon,material,...p))
  for(const gun of pulse)mesh(gun,long,material)
  const flagshipDrive=signature(flagshipRoot,656)
  const point=[]
  const g=escort(true,true).geometry(), s=escort(false,true).geometry(), boat=skiff().geometry()
  const ships=[]
  for(let i=0;i<guardCount+scouts.length;i++){
    const near=i<guardCount
    const body=group(root)
    const geometry=i===0?escort(true,false).geometry():i===guardCount?escort(false,false).geometry():near?g:s
    mesh(body,geometry,material)
    if(i===0)for(const xyz of guardSockets) {
      const gun=mesh(body,rotary,material,...xyz)
      for(const side of sides)mesh(gun,short,material,0,12,side*5)
      point.push(gun)
    }
    const delay=.29+pose(i,15).origin.length()*.00083+(i%5)*.288+i*.0049
    const drive=signature(body,near?119:144)
    const cover=shield(body,fieldSize(i),delay)
    ships.push({body,near,delay,cover,i,drive})
  }
  const boats=Array.from({length:10},()=>mesh(root,boat,material))
  function update(t,fx,contacts){
    const u=loopTime(t)
    for(const {o,y,z} of leaves){
      const d=windowed(t,46.31+(1-y*z)*.17,48.66,52.23,54.08)
      o.position.set(d*3,y*d*10,z*d*10)
    }
    const power=boost(u)
    flagshipDrive.y=power
    shieldMain(u,flagshipDrive,contacts?.[0])
    for(let i=0;i<mains.length;i++){
      const nozzle=mains[i]
      exhaust(fx,flagshipRoot,[nozzle],t,boost(u,i===0?-.4:i<=4?.24:.89),1.18,true)
    }
    for(const item of ships){
      const {i,body,near,cover,delay}=item
      const {origin,rotation}=pose(i,t)
      body.position.copy(origin);body.rotation.copy(rotation)
      item.drive.y=boost(u,delay*.71)
      cover(u,item.drive,contacts?.[i+1])
      exhaust(fx,body,near?guardJets:scoutJets,t,item.drive.y)
    }
    for(let i=0;i<boats.length;i++){
      const boat=boats[i]
      boat.visible=true
      if(i<3) {
        const f=t>67?t-80:t
        boat.visible=f>-5&&f<17.5
        if(i===0)fly(boat,traveler,f)
        if(i===1)fly(boat,lead,f)
        if(i===2)fly(boat,traveler,f+.39,5,21,15)
      } else if(i<6) {
        boat.visible=t>=17&&t<26
        if(i===3)fly(boat,inbound,t)
        else leaveDock(boat,t,i===5)
      } else {
        const k=i-6, a=phase(t)
        boat.position.set(-100+180*k+181*sin(a*2+k),-82+47*cos(a*3+k),275-561*(k%2)+16*sin(a*4+k))
        boat.rotation.set(.14*sin(a*5+k),.12*cos(a*4+k),.14*sin(a*3+k))
      }
      if(boat.visible)exhaust(fx,boat,skiffJets,t,.16,1.)
    }
    return power
  }
  return {update,flag,ships,pulse,point,scout:ships[guardCount].body,guard:ships[0].body,boats,geos:{g,s,boat}}
}
