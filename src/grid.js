// All solid geometry is made from integer, half-open volumes. Later brushes
// can replace previous ones, including writing air. No per-asset scale.
import { T, min,max,round,floor,ceil,abs,sides } from './math.js'
export const M={
  air:0, coal:1, ink:2, night:3, slate:4, blue:5, silver:6, porcelain:7, white:8,
  saffron:9, gold:10, copper:11, brass:12, red:13, teal:14, jade:15, rubber:16,
  stone:17, basalt:18, rust:19, stratum:20, quartz:21, iron:22, shadow:23,
  sea:24, steel:25, pearl:26, clay:27, ice:28,
  cyan:32, mint:33, lamp:34, amber:35, hot:36, scarlet:37, violet:38, dim:39,
  engine:40, bore:41, rail:42, cell:43, hall:44, display:45, glyph:46,
  marker:47, scan:48, glass:49, inner:50, vein:51, seam:52, rim:53, charge:54
}
const swatches=[
  0,0x0b1224,0x162137,0x263751,0x425571,0x6b829e,0xa3b4c2,0xdadeda,0xfffae9,
  0xff961d,0xffc338,0xab4218,0xcc8741,0xe14826,0x0c5460,0x26afa8,0x151923,
  0x665253,0x443d49,0x985f44,0x896d65,0xb79c82,0x735854,0x2b2735,
  0x257584,0x82929f,0xb8c6cd,0xe97227,0xbbdef0,0,0,0,
  0x25e8ff,0x5effde,0xc7fbff,0xff9e28,0xffda79,0xff4619,0x9c70ff,0x2aaccb,
  0x49eeff,0x41ffe6,0x36fbdf,0x55ffdc,0xffad32,0x24cbe5,0x67fff4,
  0xff7023,0x66f5ff,0x387f9c,0x704138,0x785147,0xad5833,0x69fff5,0x956eff
]
const rgba=new Uint8Array(256*4)
for(let i=0;i<swatches.length;i++) {
  const c=swatches[i]
  rgba.set([c>>16,(c>>8)&255,c&255,i],4*i)
}
const B=48
export class Grid {
  constructor(){ this.boxes=[] }
  fill(x,y,z,X,Y,Z,id){
    x=round(x);y=round(y);z=round(z);X=round(X);Y=round(Y);Z=round(Z)
    if(x>X)[x,X]=[X,x]
    if(y>Y)[y,Y]=[Y,y]
    if(z>Z)[z,Z]=[Z,z]
    if(x<X && y<Y && z<Z)this.boxes.push([x,y,z,X,Y,Z,id])
    return this
  }
  b(x,y,z,w,h,d,id){
    const l=round(x-w*.5),u=round(y-h*.5),a=round(z-d*.5)
    return this.fill(l,u,a,l+round(w),u+round(h),a+round(d),id)
  }
  add(other,x=0,y=0,z=0,scheme=[1,2,3]){
    const offset=[x,y,z]
    for(const r of other.boxes){
      const q=[]
      for(let a=0;a<3;a++) {
        let i=abs(scheme[a])-1,s=scheme[a]<0?-1:1
        q[a]=r[i]*s+offset[a]
        q[a+3]=r[i+3]*s+offset[a]
      }
      this.fill(...q,r[6])
    }
    return this
  }
  // Extrude nested lozenges or chamfered ports in a plane normal to axis.
  port(axis,center,length,ru,rv,thick,id,cut=1,step=1){
    const u=(axis+1)%3,w=(axis+2)%3
    const pos=center.slice(),dims=[0,0,0]
    dims[axis]=length
    const radius=(y,a,b)=>max(0,round(a*min(1,(1-y/b)/cut)))
    for(let i=0;i<rv;i+=step) {
      const span=radius(i,ru,rv)
      const hole=i>=rv-thick?0:radius(i,ru-thick,rv-thick)
      dims[w]=min(step,rv-i)
      for(const sy of sides) {
        pos[w]=center[w]+sy*(i+dims[w]/2)
        if(hole<=0){
          pos[u]=center[u];dims[u]=span*2
          this.b(...pos,...dims,id)
        } else for(const sx of sides){
          pos[u]=center[u]+sx*(span+hole)/2; dims[u]=span-hole
          this.b(...pos,...dims,id)
        }
      }
    }
    return this
  }
  // Outline of an ellipse in the XZ plane.
  annulus(x,y,z,rx,rz,thick,h,id,step=1){
    for(let i=0;i<rz;i+=step){
      const a=round(rx*Math.sqrt(1-(i/rz)**2))
      const b=i>=rz-thick?0:round((rx-thick)*Math.sqrt(1-(i/(rz-thick))**2))
      for(const s of sides)for(const f of sides)
        this.fill(x+s*b,y-h/2,z+f*i,x+s*a,y+h/2,z+f*min(rz,i+step),id)
    }
    return this
  }
  geometry(){
    // Partition each assembly first. Within a brick only brush boundaries
    // need storage, even when the actual part spans thousands of voxels.
    const bricks=new Map()
    for(const r of this.boxes){
      for(let a=floor(r[0]/B);a<ceil(r[3]/B);a++)
      for(let b=floor(r[1]/B);b<ceil(r[4]/B);b++)
      for(let c=floor(r[2]/B);c<ceil(r[5]/B);c++){
        const key=(a*512+b)*512+c
        let cell=bricks.get(key)
        if(!cell){
          if(!r[6])continue
          cell={origin:[a*B,b*B,c*B],fills:[]};bricks.set(key,cell)
        }
        cell.fills.push(r)
      }
    }
    const dest=new Faces()
    for(const cell of bricks.values()) compile(cell,dest)
    const geo=dest.finish()
    this.boxes.length=0
    return geo
  }
  mesh(parent,mat,x=0,y=0,z=0) {
    return mesh(parent,this.geometry(),mat,x,y,z)
  }
}
export function mesh(parent,geo,mat,x=0,y=0,z=0){
  const obj=new T.Mesh(geo,mat)
  obj.position.set(x,y,z);parent?.add(obj)
  return obj
}
export class Faces {
  constructor(){
    this.size=1024
    this.pos=new Int16Array(this.size*12)
    this.norm=new Int8Array(this.size*12)
    this.tint=new Uint8Array(this.size*16)
    this.n=0
  }
  quad(axis,sign,x,a,b,A,C,mat){
    const i=this.n++
    if(i===this.size){
      this.size*=2
      for(const key of ['pos','norm','tint']){
        const old=this[key], ar=new old.constructor(old.length*2);ar.set(old);this[key]=ar
      }
    }
    const u=(axis+1)%3,w=(axis+2)%3
    if(sign<0){const tmp=a;a=A;A=tmp}
    const j=4*mat
    for(let k=0;k<4;k++){
      let s=12*i+3*k
      this.pos[s+axis]=x; this.norm[s+axis]=sign
      this.pos[s+u]=k===1||k===2?A:a;this.pos[s+w]=k>=2?C:b
      s=16*i+4*k
      this.tint[s]=rgba[j];this.tint[s+1]=rgba[j+1];this.tint[s+2]=rgba[j+2];this.tint[s+3]=mat
    }
  }
  finish(){
    const n=this.n, geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(this.pos.slice(0,n*12),3))
    geo.setAttribute('normal',new T.BufferAttribute(this.norm.slice(0,n*12),3))
    geo.setAttribute('pigment',new T.BufferAttribute(this.tint.slice(0,n*16),4))
    const ix=n*4<65535?new Uint16Array(n*6):new Uint32Array(n*6)
    for(let i=0,j=0;i<n*4;i+=4){ix[j++]=i;ix[j++]=i+1;ix[j++]=i+2;ix[j++]=i;ix[j++]=i+2;ix[j++]=i+3}
    geo.setIndex(new T.BufferAttribute(ix,1))
    geo.computeBoundingBox();geo.computeBoundingSphere()
    return geo
  }
}
const lut=[new Uint8Array(B+1),new Uint8Array(B+1),new Uint8Array(B+1)]
const scratch=new Uint8Array(B**3), mask=new Int16Array(B*B)
function compile({origin,fills},out) {
  const lines=[[],[],[]], sizes=[0,0,0]
  for(let p=0;p<3;p++){
    const map=lut[p],base=origin[p],line=lines[p]
    map.fill(0)
    for(const r of fills) {map[max(0,r[p]-base)]=1;map[min(B,r[p+3]-base)]=1}
    for(let i=0;i<=B;i++)if(map[i]){map[i]=line.length;line.push(i+base)}
    sizes[p]=line.length-1
  }
  const [nx,ny,nz]=sizes, stride=[1,nx,nx*ny]
  scratch.fill(0,0,nx*ny*nz)
  for(const r of fills) {
    const x=lut[0][max(0,r[0]-origin[0])],X=lut[0][min(B,r[3]-origin[0])]
    const y=lut[1][max(0,r[1]-origin[1])],Y=lut[1][min(B,r[4]-origin[1])]
    const z=lut[2][max(0,r[2]-origin[2])],Z=lut[2][min(B,r[5]-origin[2])]
    for(let k=z;k<Z;k++)for(let j=y;j<Y;j++){
      const p=(k*ny+j)*nx
      scratch.fill(r[6],p+x,p+X)
    }
  }
  for(let p=0;p<3;p++){
    const u=(p+1)%3,w=(p+2)%3,m=sizes[u],n=sizes[w]
    const U=lines[u],W=lines[w]
    for(let j=0;j<=sizes[p];j++){
      let at=0,any=false
      for(let y=0;y<n;y++){
        let k=j*stride[p]+y*stride[w]
        for(let x=0;x<m;x++,k+=stride[u]){
          const l=j===0?0:scratch[k-stride[p]],r=j===sizes[p]?0:scratch[k]
          let v=0
          if((!l)!==(!r)){v=l||-r;any=true}
          mask[at++]=v
        }
      }
      if(!any)continue
      for(let y=0;y<n;y++)for(let x=0;x<m;){
        let start=y*m+x,id=mask[start]
        if(!id){x++;continue}
        let a=x+1,b=y+1
        while(a<m&&mask[y*m+a]===id)a++
        rows:while(b<n){
          for(let i=x;i<a;i++)if(mask[b*m+i]!==id)break rows
          b++
        }
        for(let i=y+1;i<b;i++) mask.fill(0,i*m+x,i*m+a)
        out.quad(p,id<0?-1:1,lines[p][j],U[x],W[y],U[a],W[b],abs(id))
        x=a
      }
    }
  }
}
