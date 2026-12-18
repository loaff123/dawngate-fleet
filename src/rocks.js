import { T,v,X,Y,Z,group,random,TAU,sin,cos,sqrt,abs,round,max,min,clamp,floor,exp,smooth,phase,windowed } from './math.js'
import { M, Faces, Grid, mesh } from './grid.js'
import { gold, lavender, red, sunlit } from './media.js'
import {slipstream} from './slipstream.js'
export const targets=[
  {pos:v(1035,0,0),r:96,hit:49.48,break:51.15,seed:531,n:21},
  {pos:v(777,181,246),r:54,hit:54.02,break:55.85,seed:217,n:14},
  {pos:v(742,62,514),r:30,hit:58.13,break:59.84,seed:747,n:10},
  {pos:v(1174,36,543),r:82,hit:64.87,break:65.64,seed:881,n:18}
]
const drift=t=>7*(49.6-t)+.052*max(0,42-t)**3-104*max(0,t-70.7)**2
export function target(id,t){ return targets[id].pos.clone().addScaledVector(X,drift(t)) }
function grain(x,y,z,s){
  let n=Math.imul(x,1299709)^Math.imul(y,15485863)^Math.imul(z,23490401)^s
  n=Math.imul(n^(n>>>13),1333377777)
  return ((n^(n>>>16))>>>0)/4294967296
}
function lattice(r,rng,coarse){
  const n=[-r],scale=coarse?max(1,r*.132):max(1,r*.043)
  while(n.at(-1)<r)n.push(min(r,n.at(-1)+max(1,round(scale*(.51+rng()*.97)))))
  return n
}
// Sample irregular mineral strata on integer cell boundaries. All chunks
// share the same partition before impact. Interior surfaces are stored on
// both sides of a fault, so pulling them apart opens a real gap.
function carve(radius,seed,count=1,hole=false){
  const rng=random(seed), r=round(radius*1.2)
  const [A,B,C]=[0,1,2].map(()=>lattice(r,rng,count===1))
  const axes=[A,B,C],nx=A.length-1,ny=B.length-1,nz=C.length-1
  const stride=[1,nx,nx*ny],size=[nx,ny,nz]
  const owner=new Int8Array(nx*ny*nz).fill(-1)
  const coat=new Uint8Array(owner.length)
  const parts=[]
  for(let j=0;j<count;j++){
    const y=1-2*(j+.5)/count, a=j*2.39996+seed, h=sqrt(1-y*y), l=.46+rng()*.49
    const xyz=v(cos(a)*h,y,sin(a)*h).multiplyScalar(l)
    parts.push({xyz,faces:new Faces(),spin:v(rng()-.5,rng()-.5,rng()-.5).normalize(),omega:(.23+rng()*.58)})
  }
  const f=seed*.35, inv=1/radius
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){
    const x=(A[i]+A[i+1])*.5*inv,y=(B[j]+B[j+1])*.5*inv,z=(C[k]+C[k+1])*.5*inv
    const u=x*x+y*y*1.19+z*z*1.05
    if(u>1.49)continue
    const rnd=grain(i,j,k,seed)
    let edge=.9+.17*sin(4*y+2*z+f)*cos(3*x-z)+.1*cos(6*z+3*x-f)*sin(6*x+2*y)
    edge+=.073*sin(11*x+y*7-z*4+f)*cos(9*y-6*z+f)+.07*(rnd-.5)
    const fault=abs(y-.21*z+.27*sin(x*4+f)+.17*x-.14)
    if(fault<.075&&x<.3)edge-=.13
    if(hole&&(x-.49+.14*z)**2+(y-.23+.09*sin(7*z))**2<.017+.011*sin(z*8+f))continue
    if(u>edge*edge)continue
    let who=0,nearest=100
    if(count>1){
      const xx=x+.048*sin(y*7+f+z*3)+.018*(rnd-.5)
      const yy=y+.05*cos(x*5+f)*sin(z*7)+.03*sin(15*x-7*z)
      const zz=z+.063*cos(y*6+f+x*2)
      for(let a=0;a<count;a++){
        let p=parts[a].xyz,d=(p.x-xx)**2+(p.y-yy)**2+(p.z-zz)**2
        if(d<nearest){nearest=d;who=a}
      }
    }
    const q=i+j*nx+k*nx*ny
    owner[q]=who
    let layer=.24*sin(4*x+f+8*y+1.3*z)+.15*sin(y*18+z*5-x*2)+.29*(rnd-.5)
    coat[q]=fault<.075?M.shadow:layer<-.24?M.basalt:layer<-.05?M.stone:layer<.2?M.iron:layer<.36?M.stratum:M.quartz
  }
  const pos=[0,0,0]
  for(let k=0,q=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,q++){
    let id=owner[q];if(id<0)continue
    const out=parts[id].faces
    pos[0]=i;pos[1]=j;pos[2]=k
    let hot=false
    for(let a=0;a<3;a++){
      const plus=pos[a]===size[a]-1?-1:owner[q+stride[a]],minus=pos[a]===0?-1:owner[q-stride[a]]
      if((plus>=0&&plus!==id)||(minus>=0&&minus!==id))hot=true
    }
    for(let a=0;a<3;a++)for(let s=-1;s<=1;s+=2){
      const w=pos[a]+s
      const neighbour=w<0||w>=size[a]?-1:owner[q+stride[a]*s]
      if(neighbour===id)continue
      const b=(a+1)%3,c=(a+2)%3,B=axes[b],C=axes[c],bi=pos[b],ci=pos[c]
      let tint=neighbour>=0?M.inner:hot?(q%3===0?M.seam:M.vein):coat[q]
      out.quad(a,s,axes[a][pos[a]+(s>0?1:0)],B[bi],C[ci],B[bi+1],C[ci+1],tint)
    }
  }
  return parts.filter(p=>p.faces.n).map(({xyz,faces,spin,omega})=>{
    const geo=faces.finish()
    const center=geo.boundingBox.getCenter(v()).round()
    geo.translate(-center.x,-center.y,-center.z)
    return {center,dir:center.clone().normalize(),geo,spin,omega}
  })
}
// Real chips accompany the larger cracked surfaces. Every instance has
// unit scale. Three separate cell assemblies give three grain sizes.
function burstChunks(root,mat,seed,count,id,fit){
  const body=targets[id]
  const epoch=body.break-.05
  const rng=random(seed)
  const shapes=[
    new Grid().b(0,0,0,1,1,2,M.quartz),
    new Grid().b(0,0,0,2,3,3,M.stone).b(1,1,0,2,1,2,M.stratum),
    new Grid().b(0,0,0,5,4,6,M.iron).b(2,0,-1,3,2,2,M.stone)
      .b(-1,2,0,4,2,3,M.stratum).b(1,-1,3,3,3,2,M.basalt)
  ]
  const swarms=shapes.map((shape,k)=>{
    const size=round(count*[.66,.41,.15][k])
    const chips=new T.InstancedMesh(shape.geometry(),mat,size)
    // Three also uses the sphere centre to sort draw calls. Anchor that
    // centre to the parent rock, independent of which frame was seen first.
    // The radius follows the actual spread of the instances below.
    chips.boundingSphere=new T.Sphere(v(),0)
    const bound=chips.geometry.boundingSphere
    const reach=bound.center.length()+bound.radius
    chips.frustumCulled=false;root.add(chips)
    const frag=[]
    for(let i=0;i<size;i++){
      const d=v(rng()-.64,rng()-.5,rng()-.47).normalize()
      // Spray from the two oblique volleys follows their upward momentum.
      if(id===1&&d.z>.12)d.y+=.76
      if(id===2&&d.z>.06&&d.x<.51)d.y=Math.max(.49,d.y+.51)
      d.normalize()
      const start=v(-.76,rng()*.46-.23,.27*(rng()-.25))
      const speed=(rng()*105+48)*(1.-k*.19)
      let delay=rng()*.43
      if(id===0&&i%4===0)delay-=rng()*.84
      if(id===1||id===2)delay-=rng()*1.5
      const origin=(delay<0?start:d.clone().multiplyScalar(.55)).multiplyScalar(body.r)
      const position=(dt,p)=>p.copy(origin).addScaledVector(d,dt*speed)
      const glide=fit((t,p)=>{
        position(t-epoch-delay,p).add(body.pos)
        p.x+=drift(t)
      },[2,3,6][k],epoch+delay)
      frag.push({position,glide,delay,spin:rng()*8+1})
    }
    return {chips,frag,k,reach}
  })
  const dummy=new T.Object3D()
  return (t,fx,center)=>{
    const age=t-epoch
    // Individual fragments coast with the old belt past the camera.
    // Keep their unit voxels intact until the belt is out of view.
    for(const {chips,frag,k,reach} of swarms){
      chips.visible=age> -1.53
      if(!chips.visible)continue
      let n=0,maxDistance2=0
      for(const {position,glide,delay,spin} of frag) {
        const dt=age-delay
        if(dt<0)continue
        position(dt,dummy.position)
        glide(t,dummy.position)
        maxDistance2=max(maxDistance2,dummy.position.lengthSq())
        dummy.rotation.set(spin*dt,spin*dt*.7,spin*dt*1.41)
        dummy.updateMatrix();chips.setMatrixAt(n++,dummy.matrix)
        if(dt<1.87){
          const p=dummy.position.clone().add(center)
          fx.dot(p,3.6+k,gold,(1.61-k*.32)*exp(-dt*3.1))
        }
      }
      chips.boundingSphere.radius=sqrt(maxDistance2)+reach
      chips.count=n;chips.instanceMatrix.needsUpdate=true
    }
  }
}
function scatter(id,o,dt,fx,p){
  if(dt<=0||dt>2.45)return
  const count=[88,38,24,79][id]
  const k=smooth([2.45,1.13,.87,2.1][id],.1,dt)
  if(k<=0)return
  for(let i=0;i<count;i++) {
    const a=i*2.4+id,dir=v(.82*cos(a)-.27,sin(a),sin(a*1.57)).normalize()
    if(id===1)dir.x-=.31
    const spread=o.r*(.45+dt*(1.04+.64*cos(5*a)))+dt*24
    const q=p.clone().addScaledVector(dir,spread)
    const tint=id===1&&i%3===0?lavender:i%7===0?red:gold
    const size=id===2?.64:id===1?1.07:1.51
    fx.line(q,q.clone().addScaledVector(dir,-o.r*(.27+.21*sin(i))),size,tint,k*3.36,.13,.88)
    fx.dot(q,size*1.8,sunlit,k*1.76)
  }
  if(id===0||id===3){
    const n=id===0?v(-.72,.19,.51).normalize():v(-.29,.53,.81).normalize()
    fx.ring(p,n,o.r*(.5+dt*1.53),2.17,gold,k*.91,144)
    fx.ring(p,n,o.r*(.46+dt*1.53),7.42,red,k*.13,144)
  }
}
export function belt(root,mat) {
  const {fit,contacts}=slipstream()
  const asteroids=group(root)
  const jobs=targets.map((o,id)=>{
    const base=group(asteroids)
    const pieces=carve(o.r,o.seed,o.n,true)
    for(const piece of pieces) {
      const {geo,dir,omega,center}=piece
      piece.obj=mesh(base,geo,mat,...center)
      const edge=dir.x-.35*dir.z+.32*dir.y
      const release=[-.054+.083*edge,.045+.91*edge,-.08+.74*edge,-.04+.17*dir.y][id]
      const speed=(.68+.83*omega)*[.44,.46,.63,.54][id]
      // Pulse and defence volleys shear the near lip before the back.
      piece.position=(t,p)=>{
        const age=max(0,t-o.break-release)
        const travel=age*speed*o.r*smooth(0,.35,age)*(1+1.05*smooth(2.,7.,age))
        p.copy(center).addScaledVector(dir,travel).addScaledVector(X,travel*[.32,.45,.12,.46][id])
        if(id===1)p.y+=travel*(.33+.58*max(0,dir.z))
        if(id===2)p.y+=travel*(.91+.36*dir.x+.47*max(0,-dir.y)*smooth(1,2.61,age))
        return age
      }
      piece.glide=fit((t,p)=>{
        piece.position(t,p)
        p.add(o.pos);p.x+=drift(t)
      },geo.boundingSphere.radius,o.break+1.29)
    }
    const chips=burstChunks(base,mat,531+id,round(o.r*3.81),id,fit)
    return (t,fx)=>{
      const dt=max(0,t-o.break)
      base.position.copy(target(id,t))
      for(const {obj,position,glide,spin,omega} of pieces){
        const age=position(t,obj.position)
        glide(t,obj.position)
        obj.quaternion.setFromAxisAngle(spin,age*omega*(id===2?1.21:.67)*smooth(0,.49,age))
      }
      chips(t,fx,base.position)
      scatter(id,o,dt,fx,base.position)
    }
  })
  const rng=random(911),models=[]
  for(const radius of [4,7,12,16,22,31,39,56,79,112]){
    models.push(carve(radius,round(rng()*8601),1,radius>22)[0].geo)
  }
  const rocks=[]
  for(let i=0;i<201;i++){
    const angle=rng()*TAU, radius=297+943*rng()
    const p=v(913+1007*rng(),sin(angle)*radius,cos(angle)*radius+127)
    let k=floor(rng()**2*7)
    if(i%23===0)k=7
    p.y+=.22*(p.z-300)
    if(p.z>8&&p.z<1000&&p.y<350&&p.y> -380)continue
    if(targets.some(o=>p.distanceTo(o.pos)<o.r+140))continue
    if(p.z>210&&p.z<756&&p.x<1357&&p.y>-190&&p.y<270)continue
    if(p.z>60&&p.z<600&&p.x<1100&&abs(p.y)<217)continue
    const obj=mesh(asteroids,models[k],mat)
    rocks.push({p,obj,rot:v(rng(),rng(),rng()),omega:.014+rng()*.09})
  }
  for(const [x,y,z,k] of [[1190,227,-329,8],[1353,-276,224,7],[979,-244,-81,6],[1290,233,96,5],[901,146,-195,4],
    [704,297,29,5],[663,249,382,3],[849,-95,262,4],[1371,280,479,6],[1167,-199,295,4],[966,247,792,4]]){
    rocks.push({p:v(x,y,z),obj:mesh(asteroids,models[k],mat),rot:v(rng(),rng(),rng()),omega:.02})
  }
  for(const body of rocks){
    body.glide=fit((t,p)=>p.copy(body.p).addScaledVector(X,drift(t)),body.obj.geometry.boundingSphere.radius)
  }
  // Keep adjacent flares legible on the same field.
  for(let j=0;j<contacts.length;j++){
    const taps=[]
    for(const c of contacts[j].sort((a,b)=>b.size-a.size))
      if(c.size>=14&&taps.every(h=>abs(h.t-c.t)>.32))taps.push(c)
    contacts[j]=taps
  }
  const nextField=lookout(root,true)
  function update(t,fx) {
    nextField(t-80)
    for(const act of jobs)act(t,fx)
    for(const {obj,p,rot,omega,glide} of rocks){
      obj.position.copy(p).addScaledVector(X,drift(t))
      glide(t,obj.position)
      obj.rotation.set(rot.x*6+omega*t,rot.y*4+.5*omega*t,rot.z*3-.36*t*omega)
    }
  }
  // Through the bridge glazing we see the same unbroken section ahead,
  // in the bridge's -Z forward coordinates. Share all its voxel surfaces.
  function lookout(parent,arrival=false) {
    // As the camera turns forwards, the next intact belt is already
    // far ahead. The broken belt continues travelling past the
    // stern until the lens has left every large fragment behind.
    const sector=group(parent)
    if(!arrival)sector.rotation.y=Math.PI/2
    for(const [id,o] of targets.entries()){
      const rock=group(sector,o.pos.x,o.pos.y,o.pos.z)
      for(const part of asteroids.children[id].children){
        if(!part.isInstancedMesh)mesh(rock,part.geometry,mat,...part.position)
      }
    }
    const background=[]
    for(const {p,obj,rot,omega} of rocks){
      if(!arrival&&((p.x<960&&p.z>280)||abs(p.y)>470))continue
      const copy=mesh(sector,obj.geometry,mat,...p)
      background.push({copy,rot,omega})
    }
    return t=>{
      if(arrival){
        sector.visible=t>=-13
        if(!sector.visible)return
        sector.position.x=drift(t)
      }else sector.position.set(-59,76,51-drift(t))
      for(const {copy,rot,omega} of background)
        copy.rotation.set(rot.x*6+omega*t,rot.y*4+.5*omega*t,rot.z*3-.36*t*omega)
    }
  }
  return {update,asteroids,rocks,contacts,fit,lookout}
}
