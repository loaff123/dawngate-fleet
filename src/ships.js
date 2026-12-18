import { T, sides, v, max,min,round,sin,cos,abs,sqrt,profile,random } from './math.js'
import { Grid,M } from './grid.js'
import { gallery,citadel } from './trim.js'

const {air,coal,ink,night,slate,blue,silver,porcelain,pearl,white,saffron,gold,copper,brass,red,teal,jade,steel,cyan,mint,lamp,amber,hot,dim,engine,bore,rail,marker,rim}=M
// Hull members are nested runs of chamfered sections, all in the same lattice.
function spar(g,table,step,mat,bevel=.28,layers=3) {
  for(let x=table[0][0];x<table.at(-1)[0];x+=step) {
    const w=min(step,table.at(-1)[0]-x)
    const [y,z,h,d]=profile(table,x+w*.5)
    const id=typeof mat==='function'?mat(x):mat
    for(let j=0;j<=layers;j++){
      const k=j/layers
      g.b(x+w*.5,y,z,w,round(h*(1-bevel*k)),round(d*(1-bevel*(1-k))),id)
    }
  }
}
function flange(g,center,halfY,halfZ,length,thick,id,cut=.35){
  g.port(0,center,length,halfY,halfZ,thick,id,cut,halfZ>27?2:1)
}
function nozzles(g,x,y,z,r,ratio=1){
  const q=round(r*ratio)
  g.fill(x-13,y-r,z-q,x+round(r*.68),y+r,z+q,air)
  flange(g,[x+r*.49,y,z],r+5,q+5,r*.96,6,ink)
  flange(g,[x+r*.83,y,z],r+7,q+7,r*.26,6,slate)
  flange(g,[x+r*.29,y,z],r+4,q+4,round(r*.45),5,blue)
  flange(g,[x+r*.14,y,z],r+3,q+3,round(r*.26),3,silver)
  flange(g,[x+r*.21,y,z],r,q,round(r*.28),3,night)
  flange(g,[x+r*.22,y,z],r-2,q-2,2,2,dim)
  flange(g,[x+r*.48,y,z],r-3,q-3,r*.5,3,teal)
  flange(g,[x+r*.51,y,z],r-5,q-5,3,r,engine)
  for(let a=-q+7;a<q-5;a+=5)g.b(x+r*.45,y,z+a,2,(r-6)*1.3,2,lamp)
  if(r>=18){
    const inner=round(r*.48)
    flange(g,[x+r*.32,y,z],r-5,q-5,4,max(4,r*.24),ink,.38)
    flange(g,[x+r*.27,y,z],r-6,q-6,3,2,teal,.41)
    flange(g,[x+r*.39,y,z],inner+1,inner+1,3,3,dim,.4)
    for(const s of sides){
      const outer=round(r*.78)
      g.b(x+4,y+s*outer,z,10,7,round(r*.5),slate)
      g.b(x,y+s*outer,z,3,3,round(r*.31),mint)
      g.b(x+4,y,z+s*outer,10,round(r*.5),7,slate)
      g.b(x,y,z+s*outer,3,round(r*.31),3,mint)
    }
  }
  for(const s of sides)g.b(x+3,y+s*(r+3),z,7,3,max(3,q*.66),cyan)
}
function hatch(g,x,y,z,r,axis=2){
  g.port(axis,[x,y,z],3,r,r,r,night)
  g.port(axis,[x,y,z],4,r-2,r-2,2,gold)
  g.port(axis,[x,y,z],5,r-5,r-5,r,teal)
  g.port(axis,[x,y,z],6,round(r*.32),round(r*.32),r,mint)
}
export const mains=[[-560,0,0,46],[-536,46,80,29],[-536,46,-80,29],[-536,-46,80,29],[-536,-46,-80,29],
  [-478,2,154,23],[-478,2,-154,23],[-483,84,0,19],[-494,-81,0,18]]
export const pulseStations=[]
for(const s of sides)for(const [x,y,z] of [[-190,120,69],[-46,111,70],[82,106,67],[214,94,60],[326,76,48]])pulseStations.push([x,y,s*z])
export function flagship(){
  const g=new Grid()
  const hull=[[-511,0,0,110,134],[-469,-2,0,166,213],[-328,-1,0,204,284],[-214,1,0,220,301],
   [-109,0,0,191,294],[32,1,0,181,256],[124,0,0,163,224],[210,2,0,143,189],[275,0,0,117,156],[346,0,0,88,120]]
  spar(g,hull,8,night,.48,5)
  const deck=[[-463,75,0,18,54],[-379,92,0,28,120],[-270,105,0,31,156],[-161,97,0,42,189],
    [-28,92,0,32,162],[104,85,0,23,152],[241,72,0,18,115],[341,53,0,10,92]]
  spar(g,deck,6,x=>x>-225&&x<-183?saffron:porcelain,.36,4)
  spar(g,[[-469,-68,0,24,63],[-281,-102,0,45,132],[-156,-98,0,36,119],[32,-81,0,45,111],
    [236,-60,0,31,72],[403,-30,0,12,41]],7,x=>x>90?slate:pearl,.51,3)
  for(let i=-420;i<254;i+=26){
    const [y,,h,d]=profile(hull,i)
    g.b(i,y-h*.42,0,12,h*.19,d*.81,slate)
    g.b(i-3,y-h*.46,0,4,h*.1,d*.8,steel)
    g.b(i,y-h*.49,0,5,4,d*.63,dim)
  }
  const fin=new Grid()
  // Long shoulder with a gap of sky between the inner and outer beams.
  spar(fin,[[-487,7,147,31,35],[-439,11,151,76,72],[-324,21,170,99,86],[-229,18,174,97,99],
    [-168,21,160,94,102],[-53,18,141,84,85],[110,17,115,52,66],[258,14,89,40,44],[425,6,72,26,31],[518,1,58,20,15]],6,ink,.41,3)
  spar(fin,[[-460,43,149,9,28],[-347,61,160,37,73],[-289,71,163,36,74],[-204,69,171,41,95],[-125,66,152,39,91],
    [25,55,127,29,54],[134,46,97,21,50],[268,38,81,10,27]],5,x=>x<-265&&x>-311?saffron:porcelain,.34,4)
  spar(fin,[[-475,-28,150,9,31],[-383,-38,168,25,48],[-285,-45,174,26,67],[-201,-38,168,27,84],
    [-65,-34,145,21,61],[187,-21,96,17,50],[350,-21,73,9,30]],7,blue,.36,3)
  // Swept stabiliser and forward-slung tips.
  spar(fin,[[-411,19,215,13,28],[-341,25,210,30,54],[-244,27,192,43,87],[-143,32,168,25,70],[-45,39,137,8,41]],5,
    x=>x<-376?gold:x<-355?night:pearl,.55,3)
  spar(fin,[[-411,14,221,9,17],[-339,13,229,18,28],[-278,8,220,24,26],[-182,7,184,11,28]],5,night,.39,2)
  spar(fin,[[-374,15,239,4,5],[-338,14,243,3,5],[-278,12,231,3,6],[-220,9,210,3,5]],4,mint,.2,1)
  // Laminate armour follows the longitudinal change in section.
  const side=[[-432,18,104,105,42],[-324,19,125,133,54],[-211,20,135,159,57],
   [-27,16,127,135,60],[124,12,103,114,49],[253,9,88,87,45],[370,7,76,65,34],[480,1,65,54,26],[554,0,49,29,15]]
  for(let x=-428;x<554;x+=4) {
    const [y,z,h,w]=profile(side,x)
    const i=(x+428)%88, gap=i<6||i>84
    const a=(x+428)%176
    const id=x>=-400&&x<-350||x>=-79&&x<-38||x>=282&&x<333?saffron:x>=530?gold:porcelain
    const Y=y+h*.33
    fin.b(x+2,y,z,4,h*.91,w*.82,night)
    fin.b(x+2,Y,z-5,4,h*.51,w*.98,gap?slate:id)
    fin.b(x+2,Y-3,z,4,h*.34,w*1.08,gap?blue:id===saffron?gold:white)
    fin.b(x+2,Y+h*.16,z-8,4,h*.31,w*.71,gap?ink:id)
    fin.b(x+2,y-h*.30,z,4,h*.24,w,gap?night:pearl)
    fin.b(x+2,y-h*.33,z-3,4,h*.31,w*.71,gap?slate:steel)
    fin.b(x+2,y+1,z+w*.46,4,round(h*.22),6,coal)
    if(i>=12&&i<80)fin.b(x+2,y+3,z+w*.5,4,3,4,a<88?mint:cyan)
    if(i>=16&&i<=56)fin.b(x+2,y-4,z+w*.49,4,2,4,i===36?amber:dim)
    if(i>8&&i<25)fin.b(x+2,Y,z+w*.54,4,round(h*.11),5,night)
    if(i>=12&&i<23)fin.b(x+2,Y,z+w*.54+2,4,3,4,i===12?amber:slate)
    if(i===64||i===72)fin.b(x+2,y+2,z+w*.53,4,h*.28,5,blue)
    if(x<382){
      const [yc,,hc,dc]=profile(hull,x)
      fin.b(x+2,yc-hc*.27,dc*.391,4,round(hc*.39),dc*.19,gap?ink:slate)
      fin.b(x+2,yc-hc*.33,dc*.445,4,round(hc*.16),dc*.135,gap?night:blue)
      if(a<142&&i>5) fin.b(x+2,yc-hc*.35,dc*.514,4,3,3,a<70?cyan:dim)
    }
  }
  // The paired stepped jaws close around a single sunken diamond.
  spar(fin,[[177,5,83,67,22],[331,1,86,81,47],[410,-3,85,80,47],[487,-1,77,66,44],
    [532,0,64,41,30],[559,1,47,22,14]],4,x=>x>488&&x<506?saffron:pearl,.5,4)
  spar(fin,[[212,0,91,18,8],[315,0,108,27,11],[418,0,108,22,11],[493,0,97,17,12],[551,0,65,8,4]],4,ink,.45,2)
  spar(fin,[[256,1,102,3,3],[340,1,114,4,4],[414,1,114,4,4],[482,1,106,3,3],[537,1,79,2,4]],3,rail,.1,1)
  for(let i=0;i<7;i++){
    const x=332+i*22
    fin.b(x,25,98,8,14,13,i===5?gold:steel)
    fin.b(x,25,105,5,6,3,night)
  }
  for(const s of sides) g.add(fin,0,0,0,[1,2,3*s])
  // Split back spine, command terraces and blade aerials.
  for(const s of sides) {
    const railDeck=[[-468,82,s*46,10,17],[-350,107,s*52,22,30],[-265,116,s*54,21,35],
      [-168,112,s*51,17,34],[21,99,s*41,12,21],[153,87,s*36,10,15],[316,64,s*34,7,12]]
    spar(g,railDeck,6,x=>x<-241?slate:pearl,.45,2)
    spar(g,[[ -435,89,s*42,3,4],[-346,119,s*51,3,6],[-270,127,s*52,4,5],[-181,120,s*49,4,5]],6,rim,.1,1)
  }
  for(let i=0;i<5;i++){
    const w=191-i*29,d=116-i*14,y=115+i*10,x=-233-i*13
    g.b(x,y,0,w,12,d,night)
    g.b(x-3,y+3,0,w-2,8,d+6,i===3?saffron:porcelain)
    g.b(x+1,y-2,0,w+2,3,d+2,i%2?mint:dim)
    for(const s of sides) g.b(x+12,y,d*s*.5,9,11,9,slate)
  }
  for(const [x,y,z,h] of [[-276,153,6,52],[-247,153,-10,29],[-301,151,-19,38],[-354,122,30,22]]){
    g.b(x,y+6,z,12,16,10,ink).b(x,y+h*.46,z,5,h,5,silver).b(x,y+h,z,3,7,3,marker)
  }
  for(const [x,y,z] of pulseStations) {
    g.b(x,y-14,z,67,25,44,night)
    g.b(x,y-7,z,54,12,50,slate)
    g.b(x,y-2,z,50,5,43,pearl)
  }
  // Cut the transverse through-hangar before constructing its portals.
  g.fill(-148,-57,-270,0,23,270,air)
  for(const s of sides){
    g.b(-74,-59,s*126,158,9,179,blue)
    g.b(-74,25,s*128,156,9,172,night)
    for(const d of sides) g.b(-74+76*d,-16,s*152,9,87,119,slate)
    g.port(2,[-74,-16,s*202],33,86,51,10,ink,.28,2)
    g.port(2,[-74,-16,s*213],14,83,48,8,pearl,.28,2)
    g.port(2,[-74,-16,s*221],4,78,43,3,saffron,.28)
    g.port(2,[-74,-16,s*220],4,75,40,2,mint,.28)
    for(const d of sides){
      g.b(-74+82*d,-17,s*219,9,47,11,night)
      g.b(-74+83*d,-17,s*225,3,32,2,amber)
    }
    g.b(-74,-60,s*199,118,8,74,pearl)
    g.b(-74,-60,s*236,111,3,3,cyan)
  }
  // Paired accelerator tracks and the stepped iris.
  for(let i=0;i<12;i++){
    const x=213+i*21,h=round(74-i*2)
    g.port(0,[x,0,0],24,h,h+9,17,ink,.93,2)
    g.port(0,[x+2,0,0],14,h+4,h+13,9,i%3===0?steel:slate,.93,2)
    g.port(0,[x+8,0,0],4,h+5,h+14,4,rail,.93,2)
    for(const s of sides)g.b(x,h-3,s*14,17,9,9,rail)
  }
  g.port(0,[420,0,0],12,48,52,56,coal)
  for(const [x,r,d,w,id] of [[451,71,46,27,night],[458,77,19,10,pearl],[471,69,17,13,slate],
    [478,73,14,8,saffron],[487,67,12,6,gold],[487,61,17,7,ink],[492,55,7,3,rail],[467,52,25,6,coal],
    [468,46,10,3,bore],[453,43,21,6,night],[454,37,6,2,silver],[438,35,18,7,ink]])g.port(0,[x,0,0],d,r,r,w,id)
  g.port(0,[442,0,0],6,28,28,3,rail)
  g.port(0,[431,0,0],10,25,25,6,slate)
  g.port(0,[428,0,0],8,20,20,7,ink)
  g.port(0,[431,0,0],5,13,13,14,bore)
  // White ceramic caps, inlaid seams and the lips of the two leading prongs.
  for(const s of sides){
    g.port(0,[554,0,s*49],8,14,10,12,slate,.58)
    g.port(0,[557,0,s*49],4,11,8,3,pearl,.48)
    g.port(0,[557,0,s*49],2,8,5,5,ink,.5)
    for(const j of [-4,0,4])g.b(558,j,s*49,2,2,6,j===0?rail:dim)
    for(let i=0;i<7;i++){
      const y=56-i*3,z=14+i*3
      for(const r of sides)g.b(494,s*y,r*z,6,4,4,i===3?amber:night)
    }
    for(const j of [-1,1]){
      const p=s*j
      g.b(474,p*7,s*51,41,4,5,steel)
      g.b(474,p*7,s*48,39,2,3,rail)
    }
    g.b(481,s*65,0,29,11,9,steel)
    g.b(489,s*65,0,22,9,6,ink)
    g.b(497,s*65,0,9,5,3,amber)
  }
  gallery(g)
  citadel(g)
  for(const [x,y,z,r] of mains) {
    g.b(x+47,y,z,40,1.9*r,1.9*r,night)
    nozzles(g,x,y,z,r)
    for(let j=0;j<4;j++)flange(g,[x+1+j*4,y,z],r+6-j*2,r+6-j*2,3,2,[steel,ink,teal,dim][j],.42)
  }
  return g
}

// Each quadrant slides on its own diagonal guide. The jagged inner edges
// read as a smaller dark lozenge when the accelerator is at rest.
export function iris(){
  const g=new Grid()
  for(let i=0;i<13;i++){
    const y=5+i*2,z=29-i*2
    const x=500+min(i,12-i)
    g.b(x,y+9,z,14,26,2,ink)
    g.b(x+5,y+10,z,11,20,2,i===0||i===12?night:steel)
    g.b(x+10,y+12,z,6,9,2,i<4||i>8?pearl:night)
    g.b(x+10,y+5,z,4,4,2,saffron)
    g.b(x+7,y+1,z,5,3,2,rail)
    if(i>=4&&i<=8)g.b(x+13,y+12,z,3,4,2,i===4||i===8?gold:dim)
  }
  g.b(492,28,20,18,12,10,slate)
  return g
}

// Compact sentries carry paired rotary batteries. The lighter pickets
// carry their launch rails on the two ends of a swept transverse yoke.
export const guardSockets=[[12,26,32],[12,26,-32]]
export const launchSockets=[]
for(const s of sides)for(let i=0;i<4;i++)launchSockets.push([5,21,s*(48+i*8)])
export const guardJets=[[-91,0,0,12],[-80,0,-34,8],[-80,0,34,8]]
export const scoutJets=[[-99,0,0,9],[-59,0,56,7],[-59,0,-56,7]]
export const skiffJets=[[-15,0,0,2.8],[-12,0,8,1.45],[-12,0,-8,1.45]]
export function escort(isGuard,complete) {
  const g=new Grid()
  if(isGuard){
    spar(g,[[-83,0,0,29,38],[-56,1,0,54,92],[-25,2,0,59,107],[22,1,0,50,95],
      [59,1,0,37,71],[88,0,0,24,30],[97,0,0,12,19]],3,night,.52,4)
    spar(g,[[-62,21,0,9,31],[-25,28,0,14,34],[23,23,0,13,36],[83,8,0,13,21],[97,4,0,6,14]],3,
      x=>x<-31?gold:x<-8?saffron:porcelain,.35,3)
    for(const s of sides){
      spar(g,[[-80,4,34*s,23,19],[-52,5,38*s,40,40],[-24,4,42*s,44,42],[9,2,41*s,39,38],
       [54,2,32*s,33,30],[85,0,16*s,19,17]],3,x=>x<-61?steel:x< -32?saffron:pearl,.48,3)
      spar(g,[[-64,2,55*s,10,6],[-26,4,61*s,15,7],[15,3,57*s,12,7],[60,2,42*s,8,6],[83,1,24*s,6,4]],3,ink,.4,1)
      spar(g,[[-61,3,58*s,2,3],[-28,4,65*s,3,3],[20,3,59*s,3,4],[59,2,46*s,2,2],[80,1,28*s,2,3]],3,cyan,.3,1)
      spar(g,[[-62,-19,29*s,11,24],[-19,-24,41*s,18,25],[28,-22,32*s,13,24],[76,-13,14*s,8,14]],3,slate,.3,2)
      for(let j=0;j<4;j++){
        g.b(-53+j*8,25,38*s,4,7,24,night)
        g.b(-53+j*8,29,41*s,3,2,10,j===0?amber:blue)
      }
      g.b(10,21,32*s,42,11,29,ink)
      g.b(10,25,32*s,36,3,32,steel)
      g.b(-30,26,16*s,45,28,8,slate)
      g.b(-34,36,16*s,27,12,7,porcelain)
      g.b(-42,45,16*s,11,9,5,white)
      g.b(-43,51,16*s,4,4,4,marker)
      g.b(-32,33,20*s,28,9,3,ink)
      g.b(-32,34,22*s,24,5,2,steel)
      g.b(-32,35,23*s,19,2,2,dim)
      for(let j=0;j<4;j++)g.b(-40+j*5,32,23*s,3,2,2,j%2?amber:slate)
      g.b(-41,41,17*s,14,6,8,saffron)
      g.b(-41,44,20*s,11,4,4,ink)
      g.b(-41,44,22*s,7,2,2,mint)
      g.b(-30,40,16*s,8,7,9,blue)
      g.b(-30,44,16*s,7,2,5,steel)
      for(let j=0;j<5;j++) {
        const x=-21+j*13,z=round(62-.24*(x+21))
        g.b(x,11,s*z,10,7,7,pearl)
        g.b(x,12,s*(z+3),7,4,3,slate)
        g.b(x,12,s*(z+5),5,1,2,j%3?dim:amber)
        g.b(x,-6,s*z,11,6,5,j%4?steel:gold)
      }
      for(let j=0;j<4;j++){
        const x=40+9*j,y=21-2*j,z=34-4*j
        g.b(x,y-2,s*z,8,6,18,steel)
        g.b(x,y+1,s*z,7,3,16,j===0?gold:porcelain)
        g.b(x-1,y+3,s*(z+3),3,2,7,j===2?amber:slate)
      }
      if(complete)g.add(ciws(),12,26,32*s)
    }
    g.port(0,[90,0,0],8,16,17,4,gold)
    g.port(0,[95,0,0],4,11,12,4,slate)
    g.port(0,[97,0,0],3,7,7,7,mint)
    for(let i=0;i<3;i++)g.b(-13+i*9,36-i,0,6,3,26,i===1?ink:mint)
    for(const a of guardJets)nozzles(g,...a)
  } else {
    spar(g,[[-91,0,0,16,17],[-59,1,0,35,38],[-15,0,0,38,58],[25,0,0,26,39],[99,0,0,11,14],[114,0,0,6,10]],
      3,ink,.43,3)
    spar(g,[[-85,10,0,8,16],[-32,15,0,15,31],[13,13,0,12,37],[97,4,0,8,15],[114,3,0,5,7]],
      3,x=>x<-20?saffron:x>94?gold:porcelain,.43,3)
    g.b(-31,23,0,30,4,17,night).b(-30,26,0,21,2,12,cyan)
    for(const s of sides) {
      for(let a=12;a<88;a+=2){
        const x=12-(a-12)*.83
        g.b(x,-3,a*s,round(70-(a-12)*.46),14,2,blue)
        g.b(x+11,5,a*s,round(45-(a-12)*.32),6,2,a<40?pearl:slate)
        g.b(x+19,-5,a*s,round(38-(a-12)*.2),5,2,cyan)
        g.b(x-20,1,a*s,9,17,2,saffron)
      }
      spar(g,[[-67,0,80*s,9,9],[-46,1,79*s,22,14],[12,2,76*s,25,12],[55,1,74*s,12,7],[78,0,70*s,5,4]],3,
        x=>x<-24?pearl:x>50?gold:saffron,.56,2)
      g.b(-5,1,59*s,83,24,36,night)
      g.b(-6,7,59*s,87,15,35,steel)
      g.b(-7,13,60*s,82,10,35,ink)
      g.b(-8,2,79*s,85,10,6,ink)
      g.b(-7,2,82*s,81,3,3,mint)
      for(let j=0;j<6;j++){
        const x=-42+j*14
        g.b(x,9,79*s,12,9,8,j%3===0?saffron:pearl)
        g.b(x,9,83*s,9,5,3,slate)
        g.b(x,9,85*s,6,2,2,j%2===0?dim:amber)
        g.b(x,-6,78*s,11,7,10,steel)
        g.b(x,-5,83*s,6,3,3,night)
      }
      for(let i=0;i<=4;i++){
        const z=s*(44+i*8)
        g.b(-9,17,z,64,11,3,i===0||i===4?gold:blue)
        g.b(-22,23,z,32,2,3,pearl)
        for(let u=0;u<3;u++)g.b(-4+u*9,23,z,6,2,3,u===2?saffron:pearl)
        g.b(-27,25,z,19,2,3,night)
        g.b(-24,26,z,8,1,1,dim)
        if(i!==4) {
          g.b(-32,20,z+s*4,11,8,6,night)
          g.b(-30,25,z+s*4,6,2,4,amber)
          if(complete) g.add(missile(),5,21,z+s*4)
        }
      }
      for(let i=0;i<4;i++){
        g.b(34,4,s*(48+i*8),8,15,6,coal)
        g.b(39,4,s*(48+i*8),3,8,4,i%2?dim:amber)
      }
      spar(g,[[8,0,25*s,11,11],[46,0,19*s,12,10],[98,0,8*s,7,5],[116,0,5*s,3,3]],3,pearl,.32,2)
      spar(g,[[17,1,30*s,3,2],[47,1,24*s,3,3],[90,1,13*s,2,3]],3,mint,.1,1)
    }
    for(const a of scoutJets) nozzles(g,...a)
  }
  return g
}
export function skiff(){
  const g=new Grid()
  spar(g,[[-14,0,0,6,8],[-7,0,0,9,12],[3,0,0,7,11],[13,0,0,4,5],[16,0,0,2,3]],1,
    x=>x< -9||x>10?saffron:porcelain,.4,2)
  g.b(-1,3,0,12,3,7,ink)
  g.b(-1,5,0,8,2,5,teal)
  g.b(3,5,0,2,1,5,mint)
  for(const s of sides){
    for(let j=4;j<12;j++){
      g.b(5-j,0,s*(j+.5),24-1.6*j,3,1,j>8?saffron:steel)
    }
    g.b(-5,0,s*8,14,5,4,saffron)
    g.b(-3,2,s*8,9,2,3,white)
    g.b(-9,3,s*8,5,4,2,saffron)
    g.b(-10,5,s*8,2,2,2,amber)
    g.b(-12,0,s*8,3,4,5,ink)
    g.b(-14,0,s*8,1,2,3,engine)
    g.b(4,0,s*5,9,2,2,night)
    g.b(5,0,s*6,7,1,1,cyan)
  }
  g.port(0,[-13,0,0],5,6,6,2,night)
  g.port(0,[-15,0,0],2,5,5,1,gold)
  g.port(0,[-14,0,0],1,4,4,1,slate)
  g.port(0,[-13,0,0],2,3,3,3,engine)
  for(const s of sides){
    g.b(1,3,s*5,10,3,3,ink)
    g.b(2,5,s*5,6,1,2,pearl)
    g.b(3,3,s*7,5,1,1,amber)
    g.b(10,0,s*4,11,3,2,pearl)
    g.b(13,1,s*4,4,2,2,saffron)
    g.b(6,-1,s*5,8,1,2,teal)
    g.b(-5,2,s*10,9,1,1,blue)
    g.b(-7,3,s*10,3,2,1,dim)
  }
  g.b(10,2,0,6,1,2,gold)
  return g
}
export function pulseGun(){
  const g=new Grid()
  g.port(1,[0,5,0],10,24,24,30,ink,.4)
  g.port(1,[0,10,0],3,22,22,4,dim,.4)
  g.port(1,[0,13,0],5,23,21,25,blue,.4)
  g.b(-4,20,0,40,17,32,night)
  for(const s of sides){
    g.b(-4,21,s*16,40,20,9,porcelain)
    g.b(-13,22,s*17,13,21,10,saffron)
    g.b(-3,20,s*21,19,8,3,ink)
    g.b(-1,21,s*23,12,2,1,amber)
    g.b(-17,20,s*21,6,14,3,steel)
    for(let k=0;k<3;k++)g.b(-9+k*6,16,s*22,3,2,2,slate)
    g.b(-5,31,s*14,27,3,6,steel)
    g.b(-8,33,s*14,17,1,4,pearl)
    g.b(1,33,s*14,6,2,3,saffron)
    g.b(-22,24,s*9,6,11,12,slate)
    g.b(-25,24,s*9,2,7,9,ink)
    for(let k=0;k<3;k++)g.b(-26,24,(6+k*3)*s,2,5,1,k===0?M.charge:dim)
  }
  g.port(0,[15,19,0],12,14,17,4,silver)
  g.b(-4,30,0,31,6,19,pearl)
  g.b(-3,33,0,20,4,12,night)
  g.b(-3,35,0,14,1,6,dim)
  return g
}
export function pulseTube(){
  const g=new Grid()
  for(const s of sides){
    g.b(24,19,s*8,38,14,9,slate)
    g.b(28,26,s*8,33,3,5,pearl)
    g.b(26,28,s*8,26,2,3,M.charge)
    g.b(30,18,s*13,22,3,2,M.charge)
    for(let i=0;i<3;i++)g.b(24+i*5,22,s*12,3,4,2,i===2?gold:steel)
  }
  g.port(0,[39,19,0],13,12,13,5,ink)
  g.port(0,[45,19,0],6,12,13,3,gold)
  g.port(0,[45,19,0],4,9,10,4,slate)
  g.port(0,[43,19,0],5,7,8,7,M.charge)
  return g
}
export function ciws(complete=true){
  const g=new Grid()
  g.port(1,[0,3,0],6,15,16,20,night,.5)
  g.port(1,[0,6,0],2,15,16,3,steel,.45)
  g.port(1,[0,7,0],2,13,15,16,blue,.5)
  g.b(-2,12,0,23,13,20,slate)
  for(const s of sides){
    g.b(-3,12,s*9,24,13,6,pearl)
    g.b(-8,12,s*10,9,14,7,saffron)
    g.b(1,14,s*12,12,5,3,ink)
    g.b(2,14,s*14,7,2,2,amber)
    for(let k=0;k<4;k++)g.b(-3+k*3,10,s*12,2,3,2,steel)
    g.port(2,[-9,13,s*14],3,6,6,3,night)
    g.port(2,[-9,13,s*15],3,5,5,2,gold)
    g.port(2,[-9,13,s*16],1,3,3,3,dim)
    g.b(-14,13,s*6,5,10,9,night)
    for(let k=0;k<3;k++)g.b(-17,10+3*k,s*6,2,1,6,k===1?amber:brass)
    g.b(12,12,s*6,6,11,10,slate)
    g.b(12,17,s*6,5,2,7,steel)
    g.b(12,13,s*11,5,5,2,brass)
    if(complete)g.add(ciwsTube(),0,12,s*5)
  }
  g.b(-2,19,0,17,4,16,porcelain)
  g.b(-5,20,0,10,3,11,steel)
  g.b(-5,21,0,8,3,9,night)
  g.b(-5,23,0,6,1,5,dim)
  g.b(4,19,0,6,4,8,night)
  g.b(7,19,0,2,2,6,cyan)
  return g
}
export function ciwsTube(){
  const g=new Grid()
  g.b(22,0,0,24,6,6,ink)
  g.b(21,3,0,20,2,4,steel)
  for(const s of sides)g.b(24,1,3*s,13,1,1,brass)
  for(let j=0;j<3;j++)g.port(0,[17+j*4,0,0],2,4,4,1,j?slate:gold,.42)
  g.port(0,[29,0,0],4,5,5,6,slate,.51)
  g.port(0,[32,0,0],3,4,4,4,brass,.49)
  g.port(0,[35,0,0],4,4,4,1,ink,.53)
  g.port(0,[35,0,0],2,3,3,1,steel,.6)
  g.b(35,0,0,2,4,4,amber)
  return g
}
export function missile(){
  const g=new Grid()
  g.b(-1,0,0,23,4,4,white)
  g.b(9,0,0,5,4,4,saffron)
  g.b(12,0,0,4,3,3,gold)
  g.b(14,0,0,3,2,2,pearl)
  g.b(6,0,0,2,4,4,ink)
  g.b(0,2,0,10,1,2,pearl)
  g.b(-10,0,0,7,5,5,slate)
  g.b(-8,0,0,3,5,5,saffron)
  g.b(-11,3,0,5,4,2,steel)
  g.b(-12,5,0,3,1,2,gold)
  g.b(-14,0,0,2,4,4,ink)
  g.b(-15,0,0,1,2,2,amber)
  return g
}
