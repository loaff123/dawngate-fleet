// Recesses, stepped glazing and alternating hot/cold service runs.
// Placed after the main sweeps, so the insets cut into the armour.
import { Grid, M } from './grid.js'
import { sides, min,max,abs,sin,round,floor,profile,random } from './math.js'
const {air,coal,ink,night,slate,blue,silver,porcelain,pearl,white,saffron,gold,copper,brass,red,teal,jade,steel,cyan,mint,lamp,amber,hot,dim,engine,bore,rail,marker,rim}=M

export function gallery(g) {
  const side=new Grid()
  const rng=random(14511)
  const row=[[10,170,18],[50,161,15],[122,145,12],[193,127,10],[239,115,8],[299,107,6]]
  // Each watch bay has its own sloping sill, vents and one open diamond.
  for(let i=0;i<6;i++){
    const x=16+i*46
    const [z,y]=profile(row,x+23).map(round)
    const bright=i===0||i===4
    side.b(x+22,y,z-6,44,30,25,night)
    side.b(x+22,y,z+4,42,26,8,ink)
    side.b(x+22,y+1,z+8,37,21,4,coal)
    side.b(x+22,y+1,z+10,35,16,3,night)
    side.b(x+22,y+14,z+3,44,5,19,slate)
    side.b(x+22,y+16,z+6,41,3,18,bright?saffron:pearl)
    side.b(x+22,y-13,z+2,42,4,19,blue)
    side.b(x+22,y-11,z+9,42,2,8,teal)
    side.b(x+22,y-9,z+11,37,2,4,rim)
    side.b(x+2,y,z+7,4,33,10,steel)
    side.b(x+4,y,z+9,3,26,9,slate)
    side.b(x+4,y+10,z+13,4,6,3,bright?gold:blue)
    for(let j=0;j<6;j++){
      side.b(x+9+j*5,y+6,z+12,4,2,2,j===4&&bright?lamp:(j+i)%5===0?teal:cyan)
    }
    if(i===1||i===4){
      side.port(2,[x+22,y,z+12],5,13,12,4,blue)
      side.port(2,[x+22,y,z+15],3,11,10,3,bright?saffron:steel)
      side.port(2,[x+22,y,z+14],3,7,6,2,ink)
      side.port(2,[x+22,y,z+14],3,4,4,4,bright?hot:mint)
    } else {
      side.b(x+19,y+1,z+12,24,2,2,dim)
      side.b(x+34,y+1,z+12,6,2,2,lamp)
      for(let j=0;j<6;j++)side.b(x+9+j*5,y-4,z+12,3,3,2,(j+i)%4===0?amber:rng()<.56?steel:teal)
    }
    for(const j of [0,1,2]){
      side.b(x+7+j*12,y-24,z-3,9,15,15,slate)
      side.b(x+7+j*12,y-24,z+5,6,9,3,ink)
      side.b(x+7+j*12,y-24,z+7,2,6,2,j===1?(i%2?amber:cyan):blue)
    }
    side.b(x+22,y-33,z-2,42,4,17,pearl)
    if(i<5){
      side.b(x+27,y+30,z-5,23,13,18,bright?saffron:porcelain)
      side.b(x+26,y+30,z+5,19,8,4,bright?copper:slate)
      side.b(x+24,y+30,z+7,14,6,3,ink)
      side.b(x+22,y+30,z+9,6,2,2,bright?hot:amber)
      side.b(x+31,y+30,z+9,4,2,2,blue)
    }
  }
  // Outboard stays and radiator walls of the afterbody.
  for(let i=0;i<7;i++) {
    const x=-444+i*39
    const [z,y]=profile([[-444,185,-5],[-397,199,0],[-336,209,-4],[-268,215,-8],[-180,212,-8]],x).map(round)
    side.b(x+17,y-2,z-8,36,36,24,night)
    side.b(x+17,y-3,z+3,33,27,11,coal)
    for(let j=0;j<6;j++){
      side.b(x+4+5*j,y-3,z+9,3,21,5,slate)
      side.b(x+4+5*j,y-4,z+12,2,14,2,j===2||j===3?teal:blue)
      side.b(x+4+5*j,y-13,z+11,3,2,3,i%3===0?amber:dim)
    }
    side.b(x+18,y+7,z+11,32,3,6,cyan)
    side.b(x+18,y-21,z,37,7,18,steel)
    side.b(x+17,y-22,z+9,27,4,4,night)
    side.b(x+10,y-22,z+11,11,2,2,i%3===0?hot:dim)
    side.b(x+36,y-6,z+7,7,44,14,i%3===0?saffron:blue)
    side.b(x+36,y-5,z+15,4,25,4,ink)
    side.b(x+36,y-2,z+17,2,14,2,steel)
  }
  for(const [x,z] of [[-373,238],[-344,243],[-315,239],[-286,234],[-257,229]]){
    side.b(x,16,z,29,14,12,ink)
    side.b(x,16,z+5,24,9,5,teal)
    side.b(x,17,z+8,22,3,3,mint)
    for(let i=0;i<4;i++)side.b(x-9+i*6,13,z+8,4,2,2,i%3===0?amber:blue)
    side.b(x,25,z+1,27,4,9,x===-344?gold:pearl)
    side.b(x,4,z+1,25,6,8,blue)
  }
  for(const [x,z] of [[-348,202],[-268,210],[-184,211]]){
    side.b(x,66,z-4,62,20,15,night)
    for(let j=0;j<7;j++){
      side.b(x-23+j*8,67,z+3,6,11,7,j%3===0?blue:slate)
      side.b(x-23+j*8,67,z+6,3,7,2,j===4?amber:dim)
    }
    side.b(x,78,z-2,65,6,14,x===-268?saffron:white)
    side.b(x,56,z,62,3,14,silver)
  }
  // The recesses over each outboard drive are caught in raking light
  // during the stern pass. A deep graphite slot separates the white lips.
  for(const sy of sides){
    for(let j=0;j<7;j++){
      const x=-513+j*10,y=sy*(49-j),z=113+5*j
      side.b(x,y,z-5,15,36,19,slate)
      side.b(x,y,z+2,11,27,11,ink)
      side.b(x,y+sy*13,z+3,16,5,10,steel)
      side.b(x,y-sy*14,z+1,16,4,11,pearl)
      side.b(x+1,y+sy*6,z+7,4,11,6,j%3===0?brass:blue)
      side.b(x-1,y-sy*5,z+8,8,4,3,j===1||j===5?amber:dim)
      side.b(x,y+sy*15,z+8,10,3,4,j<3?gold:pearl)
    }
    side.b(-493,sy*60,122,8,12,26,slate)
    side.b(-494,sy*61,135,5,6,4,dim)
  }
  side.port(0,[-408,19,215],7,8,15,3,slate,.55)
  side.port(0,[-410,19,215],5,6,12,3,saffron,.58)
  side.b(-412,19,215,3,5,18,ink)
  side.b(-413,19,215,2,2,14,cyan)
  // Segmented cheek blade and nested rhombus ports.
  for(let i=0;i<7;i++){
    const x=304+i*27,z=i<5?110:107-(i-5)*3
    side.b(x,-17,z-3,25,13,10,slate)
    side.b(x,-18,z+2,20,9,4,night)
    side.b(x,-18,z+5,16,2,3,i%3===0?amber:dim)
    side.b(x,-26,z-2,22,4,12,i===5?saffron:pearl)
    side.b(x,17,z-1,25,9,6,pearl)
    for(let j=0;j<3;j++)side.b(x-7+j*7,16,z+3,4,3,3,j===0?slate:teal)
  }
  for(const x of [342,466]){
    side.port(2,[x,0,111],10,24,16,5,ink)
    side.port(2,[x,0,116],5,19,13,4,gold)
    side.port(2,[x,0,116],6,13,9,3,blue)
    side.port(2,[x,0,115],4,8,5,8,rail)
  }
  for(const s of sides)g.add(side,0,0,0,[1,2,s*3])
}

export function citadel(g){
  // Terraced bridge lantern with forward cantilever, crowning fin and
  // external flying buttresses over the gap beside the engine blocks.
  g.b(-259,141,0,113,49,96,night)
  for(let j=0;j<4;j++){
    const x=-226-12*j,y=151+j*10
    const w=154-25*j,d=113-15*j
    g.b(x,y,0,w,10,d,slate)
    g.b(x+3,y-3,0,w+4,5,d+7,ink)
    g.b(x+6,y-3,0,w+3,3,d+10,j===0?dim:mint)
    g.b(x+1,y+3,0,w+6,5,d+12,j===1?saffron:pearl)
    for(const s of sides) {
      g.b(x-w*.25,y,d*s*.5,27,13,13,blue)
      g.b(x-w*.25,y,d*s*.5+s*6,21,9,5,night)
      g.b(x-w*.25,y,d*s*.5+s*9,16,3,3,amber)
    }
  }
  g.b(-273,190,0,49,13,43,ink)
  g.b(-275,197,0,41,6,38,silver)
  // A slotted crown leaves an opening through the crest of the bridge.
  for(let i=0;i<11;i++){
    const y=188+i*3,x=-224-i*4
    g.b(x,y,0,24-i,6,32-i*2,i===2||i===3?saffron:pearl)
    g.b(x+9-i*.5,y,0,4,4,26-i*2,slate)
    g.b(x+10-i*.5,y,0,3,2,22-i*2,i%4===0?gold:dim)
  }
  g.b(-271,218,0,32,5,9,steel)
  g.b(-268,221,0,29,3,7,amber)
  for(const s of sides){
    g.port(2,[-278,172,s*54],10,24,24,5,ink)
    g.port(2,[-278,172,s*60],7,21,21,4,gold)
    g.port(2,[-278,172,s*57],11,17,17,6,blue)
    g.port(2,[-278,172,s*58],7,10,10,10,teal)
    g.port(2,[-278,172,s*62],3,8,8,3,mint)
    for(let i=0;i<5;i++){
      g.b(-228+12*i,150,62*s,4,14,7,slate)
      g.b(-234+12*i,146,66*s,7,3,3,i%2?amber:dim)
    }
  }
  for(const s of sides){
    g.b(-280,205,12*s,12,25,9,night)
    g.b(-287,218,12*s,6,16,6,pearl)
    g.b(-287,227,12*s,3,5,3,marker)
    g.b(-312,159,s*47,32,44,18,slate)
    for(let i=0;i<7;i++){
      g.b(-311-4*i,175+6*i,s*47,26-3*i,9,18-2*i,i<5?pearl:saffron)
      g.b(-311-4*i,174+6*i,s*47,13,4,20-2*i,blue)
    }
    g.b(-339,216,s*47,4,9,4,marker)
    for(let j=0;j<5;j++){
      g.b(-437+23*j,104+j*5,s*67,17,21,s===1?38:37,slate)
      g.b(-440+23*j,111+j*5,s*67,14,9,34,pearl)
      g.b(-440+23*j,117+j*5,s*67,3,4,24,j%2===0?dim:gold)
    }
  }
  for(let i=0;i<7;i++) {
    const x=-156+i*47,y=111-i*4
    g.b(x,y-7,0,43,19,62,blue)
    g.b(x,y+2,0,41,9,55,i===2?gold:porcelain)
    g.b(x,y+6,0,38,5,26,night)
    for(const s of sides)g.b(x,y+9,8*s,31,3,4,i%3===1?mint:teal)
  }
  for(const s of sides) {
    for(let i=0;i<6;i++) {
      const x=-354+44*i
      g.b(x,-69,s*119,39,25,29,blue)
      g.b(x,-73,s*134,34,19,12,slate)
      g.b(x,-74,s*140,29,8,5,ink)
      g.b(x,-74,s*143,21,3,3,i===1?amber:mint)
    }
  }
}
