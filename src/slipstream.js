// A narrow bow wave parts the surviving rock belt. Work in the moving
// fleet frame. Fit compact, smooth transverse arcs to the ballistic paths;
// no integration or past frames are needed when the film seeks.
import {v,T,abs,sqrt,max,min,clamp} from './math.js'
import {pose,fieldSize,shipCount} from './fleet.js'

const rate=20,first=46,frames=50*rate+1
function bump(x){
  const q=1-x*x
  return q>0?q*q*q:0
}
export function slipstream(){
  const contacts=Array.from({length:shipCount+1},()=>[])
  const layout=Array.from({length:frames},(_,k)=>{
    const t=first+k/rate
    return contacts.map((_,j)=>j===0?v(0,19,0):pose(j-1,t%80).origin)
  })
  const samples=layout.map(()=>v())
  function fit(path,r,start=first,signal=true){
    const end=signal?33*rate+1:frames
    const arcs=[]
    const begin=Math.max(0,Math.ceil((start-first)*rate))
    for(let k=begin;k<end;k++)path(first+k/rate,samples[k])
    const fields=contacts.map((_,j)=>{
      const a=fieldSize(j-1)
      return v(a.x*1.02+r+3,a.y*1.035+r+4,a.z*1.035+r+4)
    })
    const close=[]
    for(let k=begin;k<end;k++){
      const p=samples[k],ships=layout[k]
      for(let j=0;j<ships.length;j++){
        const d=fields[j],o=ships[j],u=(p.x-o.x)/d.x
        if(abs(u)<1.05&&abs(p.y-o.y)<d.y+390&&abs(p.z-o.z)<d.z+390)
          close.push({p,o,d,u,k,j})
      }
    }
    for(let n=0;n<14;n++){
      let worst=null,dist=1.008
      for(const c of close){
        const y=(c.p.y-c.o.y)/c.d.y,z=(c.p.z-c.o.z)/c.d.z
        const q=c.u*c.u+y*y+z*z
        if(q<dist){worst=c;dist=q}
      }
      if(!worst)break
      const {p,o,d,u,k,j}=worst
      let y=(p.y-o.y)/d.y,z=(p.z-o.z)/d.z
      const len=sqrt(y*y+z*z)
      if(len<1e-4){y=1;z=0}else{y/=len;z/=len}
      const t=first+k/rate
      const speed=rate*abs(samples[min(k+1,end-1)].x-samples[max(k-1,begin)].x)*.5
      const width=clamp(3.1*d.x/max(10,speed),.26,2.72)
      const shift=max(.034,sqrt(max(0,1.055-u*u))-len)
      const dy=y*shift*d.y,dz=z*shift*d.z
      arcs.push({dy,dz,t,width,j})
      for(let h=max(begin,k-Math.ceil(rate*width));h<min(end,k+rate*width);h++){
        const f=bump((h-k)/(rate*width))
        samples[h].y+=f*dy;samples[h].z+=f*dz
      }
    }
    if(signal&&r>=14&&arcs.length){
      // A contact dispatches a travelling ring on the particular shield.
      for(const j of new Set(arcs.map(q=>q.j))){
        let best=1.37,event=null
        for(const c of close){
          if(j!==c.j||first+c.k/rate<70.8)continue
          const rel=v().subVectors(c.p,c.o).divide(c.d)
          if(rel.lengthSq()<best){
            best=rel.lengthSq()
            const t=first+c.k/rate
            if(j>0)rel.applyQuaternion(new T.Quaternion().setFromEuler(pose(j-1,t).rotation).invert())
            event={t,dir:rel.normalize(),size:r}
          }
        }
        if(event)contacts[j].push(event)
      }
    }
    return (t,p)=>{
      for(const a of arcs){
        const f=bump((t-a.t)/a.width)
        p.y+=f*a.dy;p.z+=f*a.dz
      }
      return p
    }
  }
  return {fit,contacts}
}
