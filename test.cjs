const fs=require('node:fs')
const assert=require('node:assert/strict')
const w=require('./world.json')
const paths=new Set(w.files)
assert(paths.size===w.files.length && paths.size<=96 && w.engine_version===1)
const mapPath='maps/'+w.entry_map+'.json'
assert(!paths.has(mapPath) && !paths.has('world.json'))
let total=0
for (const file of [mapPath,...paths]){
  const size=fs.statSync(file).size
  total+=size
  assert(size<=(file.startsWith('models/')?131072:65536))
  if (!file.endsWith('.json')) continue
  const data=require('./'+file)
  if(file.startsWith('models/')){
    assert(data.length>=1 && data.length<=128)
    for(const part of data){
      assert(part.size.every(v=>v>=.0001 && v<=30))
      assert(part.position.every(v=>Math.abs(v)<=30))
      assert(/^[a-f0-9]{6}$/i.test(part.color))
    }
  }
}
assert(total<=524288 && fs.statSync('world.json').size<=8192)
const map=require('./'+mapPath)
for(const d of map.decorations)assert(paths.has('models/'+d.visual+'.json'))
for(const o of map.objects)assert(paths.has('prefabs/'+o.prefab+'.json'))
assert(!w.files.some(f=>f.startsWith('game_modes/')))
assert(!('mode' in map.arena))
assert.equal(map.arena.spawns.length,4)
assert.equal(map.arena.goal,3)
assert.equal(require('./mobs/ball.json').temperament,'passive')
assert.deepEqual(require('./inventory.json').starter,[])
assert(!w.files.some(f=>f.startsWith('items/')))
console.log('Package checks passed',total,'bytes')
