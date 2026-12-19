import { T,LENGTH,v,phase,sin,smooth,windowed,loopTime } from './math.js'
import { direct } from './camera.js'
import { surface } from './surface.js'
import { shadowRig } from './shadows.js'
import { optics } from './optics.js'
import { universe } from './universe.js'
import { makeFleet,boost } from './fleet.js'
import { Rays } from './media.js'
import { hangar, bridge, reactor, conduit } from './rooms.js'
import {wake} from './wake.js'
import { belt } from './rocks.js'
import { artillery, charging } from './ordnance.js'

const canvas=document.querySelector('canvas')
const lens=optics(canvas)
const camera=new T.PerspectiveCamera()
const scene=new T.Scene()
const sky=universe(lens.renderer)
sky.addTo(scene)
const groups=Array.from({length:4},()=>new T.Group())
scene.add(...groups)
const [exterior,command,atrium,tunnel]=groups
const fx=new Rays(scene)
const light=surface()
const fleet=makeFleet(exterior,light.mat)
const dock=hangar(exterior,light.mat,fleet.geos)
const interiors={bridge:bridge(command,light.mat,fleet.geos),core:reactor(atrium,light.mat),conduit:conduit(tunnel,light.mat)}
const debris=belt(exterior,light.mat)
const approach=debris.lookout(command)
const shoot=artillery(exterior,light.mat,fleet,light)
const streamRoot=new T.Group()
exterior.add(streamRoot)
const stream=wake(streamRoot,light.mat,debris.fit)
const shadow=shadowRig(scene,light)
let lastWidth=0,lastHeight=0
function resize(){
  const width=Math.max(1,Math.min(3840,window.innerWidth))
  const height=Math.max(1,Math.min(2160,window.innerHeight))
  if(lastWidth!==width||lastHeight!==height){
    lastWidth=width;lastHeight=height
    lens.size(width,height)
    sky.resize(width*2,height*2)
  }
}
function present(t) {
  resize()
  const shot=direct(camera,t,canvas.width/canvas.height)
  const room=({hangar:1,bridge:2,core:3,conduit:4})[shot]||0
  for(let i=0;i<groups.length;i++)groups[i].visible=i===Math.max(0,room-1)
  streamRoot.visible=room===0
  sky.view(room===2)
  fx.begin(camera)
  const u=loopTime(t)
  light.set(t,room,windowed(u,67.4,69.9,80.2,84.7),boost(u),charging(t))
  if(room<2) {
    fleet.update(t,fx,debris.contacts)
    dock(t,fx,light)
    debris.update(t,fx)
    shoot(t,fx)
    if(room===0)stream(t,fx,camera,light.u.lights.value)
  } else {
    if(room===2)approach(t)
    interiors[shot](t,fx,light)
  }
  fx.end()
  if(room<2)shadow(lens.renderer)
  lens.draw(scene,camera)
}
// One clock drives all moves, ballistic events and shaders. In export mode
// the animation callback yields ownership of the canvas until end().
let fps=0,count=0,now=0,origin=0,resumeAt=0
function play(at) {
  if(!fps) {
    // Wrap in milliseconds. Remainder on decimal seconds could put
    // e.g. the 133.200 s callback just before a cut at 53.200 s.
    const ms=(Math.max(at,resumeAt)-origin)%(LENGTH*1000)
    const frame=Math.round(ms*.06)
    now=Math.abs(ms-frame*(1000/60))<1e-7?(frame%(LENGTH*60))/60:ms/1000
    present(now)
  }
  requestAnimationFrame(play)
}
async function renderExport(i){
  now=i/fps
  present(now)
  // Wait for the drawing commands themselves. Never consult the playback
  // clock here: waiting for the GPU must not advance the scene.
  const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  if(!fence)throw new Error('WebGL context unavailable')
  try{
    for(;;){
      const status=gl.clientWaitSync(fence,0,0)
      if(status===gl.WAIT_FAILED)throw new Error('WebGL frame failed')
      if(status!==gl.TIMEOUT_EXPIRED)break
      await new Promise(done=>setTimeout(done,1))
    }
  }finally{gl.deleteSync(fence)}
}
present(0)
// Drain first-use shader compilation and uploads before starting the clock.
const gl=lens.renderer.getContext()
gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
origin=resumeAt=performance.now()
window.videoExport={
  runs:['tour'],
  async begin(runId,options={}) {
    if(runId!=='tour')throw new RangeError('Unknown run')
    const rate=options.fps??60
    if(!Number.isFinite(rate)||rate<=0)throw new RangeError('Invalid fps')
    document.getElementById('viewer-tools').hidden=true
    fps=rate;count=Math.ceil(LENGTH*fps)
    await renderExport(0)
    return {frames:count}
  },
  async frame(i) {
    if(!fps||!Number.isInteger(i)||i<0||i>=count)throw new RangeError('Frame outside the active run')
    await renderExport(i)
  },
  end(){
    if(!fps)return
    resumeAt=performance.now()
    origin=resumeAt-now*1000
    document.getElementById('viewer-tools').hidden=new URLSearchParams(location.search).has('still')
    fps=0
  }
}
requestAnimationFrame(play)
