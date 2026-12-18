import * as T from '../vendor/three.module.min.js'
export { T }
export const TAU = Math.PI*2, LENGTH=80
export const {sin,cos,abs,min,max,sqrt,floor,ceil,round,pow,exp}=Math
export const clamp=(t,a=0,b=1)=>max(a,min(b,t))
export const mix=(a,b,t)=>a+(b-a)*t
export const ramp=(a,b,x)=>clamp((x-a)/(b-a))
export const smooth=(a,b,x)=>{const t=ramp(a,b,x);return t*t*(3-2*t)}
export const windowed=(x,a,b,c,d)=>smooth(a,b,x)*smooth(d,c,x)
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const X=v(1,0,0), Y=v(0,1,0), Z=v(0,0,1)
export const sides=[-1,1]
export function group(parent,x=0,y=0,z=0){
  const o = new T.Group()
  o.position.set(x,y,z)
  parent?.add(o)
  return o
}
export function random(seed){
  return ()=>{seed|=0;seed=seed+0x6D2B79F5|0
    let n=Math.imul(seed^seed>>>15,1|seed)
    n=n+Math.imul(n^n>>>7,61|n)^n
    return ((n^n>>>14)>>>0)/4294967296}
}
// Time-weighted cubic Hermite interpolation. A key never stops by default.
export function track(keys,t) {
  const end=keys.length-1
  let j=0
  while(j<end-1 && keys[j+1][0]<t)j++
  const a=keys[max(0,j-1)], b=keys[j], c=keys[j+1], d=keys[min(end,j+2)]
  const h=c[0]-b[0], u=clamp((t-b[0])/h), k=u*u
  const result=[]
  for(let i=1;i<b.length;i++){
    const m=(c[i]-a[i])*h/(c[0]-a[0])
    const n=(d[i]-b[i])*h/(d[0]-b[0])
    result.push(mix(b[i],c[i],k*(3-2*u))+m*u*(1-u)*(1-u)-n*k*(1-u))
  }
  return result
}
export function profile(keys,x) {
  let i=0
  while(i<keys.length-2 && keys[i+1][0]<x)i++
  const a=keys[i],b=keys[i+1],t=ramp(a[0],b[0],x)
  return a.slice(1).map((v,k)=>mix(v,b[k+1],t))
}
export function aimX(o,dir) { o.quaternion.setFromUnitVectors(X,dir.clone().normalize()) }
export const loopTime=t=>t<18?t+LENGTH:t
export const phase=t=>t*TAU/LENGTH

