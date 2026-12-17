const fs = require('node:fs')
const files = []
function save(path,data) {
  fs.mkdirSync(require('node:path').dirname(path),{recursive:true})
  fs.writeFileSync(path,JSON.stringify(data,(_,v)=>typeof v==='number'?Math.round(v*10000)/10000:v,2)+'\n')
  if (!path.startsWith('maps/') && path!=='world.json') files.push(path)
}
const white='fffdf0', navy='11243c', gold='ffbd21'
const pitch=[], net=[]
function box(parts,x,y,z,w,h,d,color) {
  // Keep long pitch elements within the 24-unit span used by the turf.
  const count = Math.ceil(d / 24)
  const depth = d / count
  for (let i = 0; i < count; i++) {
    const center = z + (i - (count - 1) / 2) * depth
    parts.push({shape:'cube',position:[x,y,center],size:[w,h,depth],color,ink:false})
  }
}
function line(x,z,w,d) {box(pitch,x,.022,z,w,.012,d,white)}
for(let i=0;i<12;i++) box(pitch,0,0,i*3-16.5,24,.024,3,i%2?'228457':'299463')
line(0,0,22,.11)
for(let i=0;i<48;i++){
  const a=i*Math.PI/24
  box(pitch,3*Math.sin(a),.032,3*Math.cos(a),.41,.01,.11,white)
  pitch.at(-1).rotation=[0,a,0]
}
line(0,0,.36,.36)
const decorations=[], objects=[], targets=[]
for(const s of [-1,1]){
  const color=s<0?'00c6ff':'ff5846'
  line(s*11,0,.12,34)
  line(0,s*17,22,.12)
  line(0,s*10,14,.12)
  line(0,s*6,.38,.38)
  for(const side of [-1,1]){
    line(side*7,s*13.5,.12,7)
    targets.push([side*2.5,s*16.85])
    objects.push({prefab:'post',x:side*4.1,z:s*17})
    box(pitch,side*11,.85,s*17,.07,1.7,.07,white)
    box(pitch,side*10.72,1.5,s*17,.54,.36,.06,color)
  }
  decorations.push({visual:'net',x:0,z:s*17,yaw:s===1?0:Math.PI})
  // Stepped stands with alternating sections and a central aisle.
  for(let row=0;row<4;row++){
    const x=s*(14+row)
    box(pitch,x,.25+row*.25,0,1,.5+row*.5,30,navy)
    for(let i=-14;i<=14;i++) if(i%5)
      box(pitch,x,.66+row*.5,i,.74,.32,.82,(i+row)%5?color:white)
  }
  box(pitch,s*12,.42,0,.18,.84,35,navy)
  box(pitch,s*12,.86,0,.2,.06,35,color)
}
box(net,0,2.9,0,8.4,.2,.2,white)
for(const s of [-1,1]) box(net,s*4.1,1.4,2,.12,2.8,.12,white)
for(let i=-10;i<=10;i++){
  box(net,i*.4,1.4,2,.022,2.8,.022,white)
  box(net,i*.4,2.8,1,.022,.022,2,white)
}
for(let i=1;i<=7;i++){
  box(net,0,i*.4,2,8,.022,.022,white)
  for(const s of [-1,1]) box(net,s*4,i*.4,1,.022,.022,2,white)
}
// Engine 1 allows at most 128 parts per model. Keep the same map origin.
const partLimit = 128
for (let start = 0; start < pitch.length; start += partLimit) {
  const visual = start === 0 ? 'pitch' : 'pitch_' + (start / partLimit + 1)
  save('models/' + visual + '.json', pitch.slice(start, start + partLimit))
  decorations.push({visual, x:0, z:0, yaw:0})
}
save('models/net.json',net)
save('models/post.json',[{shape:'cube',size:[.2,3,.2],position:[0,1.5,0],color:white}])
save('prefabs/post.json',{model:'wall',size:[.2,3,.2],visual:'post',player_radius:.36})
function sphere(anchor,color,r,x=0,y=0,z=0){
  return {anchor,shape:'round',color,position:[x,y,z],size:[r,r,r],ink:false}
}
const ball=[sphere('weapon',white,.4,0,.1,-.22)]
for(const s of [-1,1]) for(const [x,y,z] of [[s,0,0],[0,s,0],[0,0,s]])
  ball.push(sphere('weapon',navy,.16,x*.14,.1+y*.14,-.22+z*.14))
save('models/football.json',ball)
save('items/football.json',{name:'Penalty kick',size:[1,1],slot:'main',model:'football',tint:gold,firearm:{damage:1,speed:28,interval_ticks:75}})
save('inventory.json',{starter:[{kind:'football',slot:'main'}]})
save('models/target.json',[sphere('body',navy,1.28),sphere('body',gold,1.22),...[-1,1].flatMap(s=>[sphere('body',gold,1.08,0,0,s*.15),sphere('body',white,.78,0,0,s*.33),sphere('body','ff5043',.46,0,0,s*.51)])])
save('mobs/target.json',{name:'Goal target',model:'target',xp:0,respawn_seconds:3,leash:2,
  behavior:{type:'quadruped',max_hp:1,chase_speed:1.5,turn_rate:15,speed_per_missing_leg:.2,
    patrol_speed:1.1,patrol_path:[[-.75,0],[.75,0]],patrol_pause_seconds:.35,patrol_stagger_ticks:29,
    return_pause_seconds:1,ranged_heal_delay_seconds:4,reaction_seconds:1,
    attack:{reach:.5,damage:1,height:1,height_loss_per_leg:.05,low_height:.44,low_damage:1,cooldown_seconds:2,strike_ticks:20},
    body:{standing_height:1.15,fallen_height:.65,head_offset_y:0,head_offset_z:0,head_melee_multiplier:1,head_projectile_multiplier:1,
      sections:[{part:'body',z:0,y:1.15,radius:.65}],legs:[[-.1,-.1],[-.1,.1],[.1,-.1],[.1,.1]],
      leg_heights:[1,1.1,1.2],leg_radius:.01,low_sweep_height:.01,leg_sweep_radius:.01,fallen_leg_radius:.01,fallen_leg_span:[.1,.2]},
    corpse_seconds:1,loot:[]}})
save('maps/pitch.json',{field_limit:45,sky_color:'509dda',horizon_color:'ffdec2',meadow_seed:28942,
  landscape:require('./maps/airfield.json').landscape,sound_sets:{rifle:['kick'],football:['kick']},
  player_spawns:[[0,-6],[0,6],[-2,-6],[2,6]],objects,decorations,mobs:{target:targets}})
// Short, pitched impact.
const wav=Buffer.alloc(44+4410*2)
wav.write('RIFF'); wav.writeUInt32LE(wav.length-8,4); wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22)
wav.writeUInt32LE(22050,24); wav.writeUInt32LE(44100,28); wav.writeUInt16LE(2,32)
wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(wav.length-44,40)
for(let i=0;i<4410;i++){
  const t=i/22050
  wav.writeInt16LE(26000*Math.exp(-28*t)*Math.sin(420*t+12*(1-Math.exp(-90*t))),44+i*2)
}
fs.writeFileSync('audio/kick.wav',wav)
files.push('audio/kick.wav','scripts/server.luau')
save('world.json',{name:'Penalty Club',engine_version:1,entry_map:'pitch',max_players:4,files:files.sort()})
