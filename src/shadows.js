import { T, v } from './math.js'
import { solar } from './surface.js'
// A fixed sun frame keeps the penumbra anchored in formation space.
// Only voxel meshes participate in the depth pass.
export function shadowRig(root,light) {
  const w=4096,h=3072
  const depth=new T.DepthTexture(w,h,T.UnsignedIntType)
  depth.compareFunction=T.LessEqualCompare
  depth.magFilter=depth.minFilter=T.LinearFilter
  const dst=new T.WebGLRenderTarget(w,h,{depthTexture:depth,depthBuffer:true,stencilBuffer:false,
    format:T.RedFormat,type:T.UnsignedByteType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const camera=new T.OrthographicCamera(-1512,1512,1134,-1134,10,5020)
  camera.position.copy(solar).multiplyScalar(2500)
  camera.lookAt(0,0,0)
  camera.updateMatrixWorld()
  camera.layers.set(1)
  root.traverse(o=>{if(o.isMesh&&o.material===light.mat)o.layers.enable(1)})
  const mat=new T.MeshDepthMaterial({colorWrite:false,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:1.1,polygonOffsetUnits:2})
  light.u.shadowTex.value=depth
  light.u.solarPV.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  return renderer=>{
    const old=root.overrideMaterial
    root.overrideMaterial=mat
    renderer.setRenderTarget(dst)
    renderer.clear(false,true,false)
    renderer.render(root,camera)
    root.overrideMaterial=old
  }
}
