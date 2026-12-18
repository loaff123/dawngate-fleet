import { T,v,TAU,sin,cos,smooth,clamp,loopTime,windowed,random } from './math.js'
import { Grid,M } from './grid.js'
import { aqua, frost, gold } from './media.js'
// Integral of a smoothstep. The dust coordinates wrap by exactly one field
// per lap. Speed is continuous both across the film seam and at cruise.
function integral(t,a,b){
  const u=clamp((t-a)/(b-a))
  return (b-a)*u*u*u*(1.-.5*u)+Math.max(0,t-b)
}
function speed(t){
  return 21*t+558*(integral(t,72,76)-integral(t,80,85))
}
const offset=t=>speed(t)-speed(66)-120*Math.max(0,67-t)**2
export function wake(root,mat,fit) {
  const period=speed(98)-speed(18)
  const rng=random(173)
  const rect=(a,b)=>a+(b-a)*rng()
  const floor=Array.from({length:12500},()=>({
    x:rng()*period,y:rect(-796,798),z:rect(-1350,2120),hot:rng(),size:rect(.16,.65)
  }))
  const shrapnel=[]
  for(let i=0;i<295;i++) {
    const p=v(rect(830,3460),rect(-580,730),rect(-772,1630))
    if(Math.abs(p.y)<198 && Math.abs(p.z)<292)continue
    const bend=fit?.((t,q)=>q.set(p.x-offset(t),p.y,p.z),4+i%3,64,false)
    shrapnel.push({p,a:rng()*TAU,k:i%3,bend})
  }
  const rocks=[]
  for(let k=0;k<3;k++) {
    const geo=new Grid().b(0,0,0,2+k*2,3+k,3+k*2,M.basalt).b(k,1,0,3+k,2+k,2+k,M.iron)
      .b(1+k,1,0,1+k,2+k,3+k,M.stratum).geometry()
    const cloud=new T.InstancedMesh(geo,mat,shrapnel.length)
    cloud.frustumCulled=false
    rocks.push(cloud);root.add(cloud)
  }
  const transform=new T.Object3D()
  const p=v(),q=v()
  return (time,fx,camera,lights)=>{
    const t=loopTime(time),dz=speed(t),boost=windowed(t,72,76,80,85)
    for(const o of rocks)o.count=0
    if(time>=61||time<17) {
      const move=offset(t)
      for(const {p:pos,a,k,bend} of shrapnel) {
        const body=rocks[k]
        transform.position.copy(pos);transform.position.x-=move
        bend?.(t,transform.position)
        transform.rotation.set(a+t*.63,a*2-t*.37,t*.73)
        transform.updateMatrix()
        body.setMatrixAt(body.count++,transform.matrix)
      }
    }
    for(const o of rocks) {o.visible=o.count>0;o.instanceMatrix.needsUpdate=true}
    for(const dot of floor) {
      const x=((dot.x-dz+period*2.5)%period)-period*.5
      p.set(x,dot.y,dot.z)
      let ds=p.distanceToSquared(camera.position)
      if(ds>850*850||ds<8*8)continue
      let d=Math.sqrt(ds)
      if(Math.abs(x+74)<144&&Math.abs(dot.y+16)<68&&Math.abs(dot.z)<260)continue
      let glow=0
      for(let i=0;i<lights.length;i++){
        const l=lights[i]
        if(l.w>0)glow+=Math.max(0,1-((x-l.x)**2+(dot.y-l.y)**2+(dot.z-l.z)**2)/(l.w*l.w))
      }
      const thruster=x< -500&&x> -1180&&Math.abs(dot.z)<232&&Math.abs(dot.y)<138
      const energy=glow*.7+(thruster?.75*(.42+boost):0.)
      const a=smooth(8,71,d)*smooth(850,363,d)*(.14+.53*dot.hot+energy)
      const w=dot.size*(.6+.00136*d)
      if(boost>.03||thruster) {
        q.copy(p);q.x-=.72+boost*(5.9+15*dot.hot)
        fx.line(p,q,w,thruster?aqua:frost,a*.55,.08,1.45)
      }
      fx.dot(p,w*1.32,glow>.42?gold:frost,a)
    }
  }
}
