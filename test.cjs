const assert = require('node:assert/strict')
const fs = require('node:fs')
const world = require('./world.json')
const map = require('./maps/' + world.entry_map + '.json')
function asset(path) {
  assert(world.files.includes(path), path)
  return require('./' + path)
}
for (const path of world.files) {
  assert(fs.existsSync(path), path)
  if (path.endsWith('.json')) asset(path)
  if (path.startsWith('models/')) {
    const parts = asset(path)
    // Conservative package budget, not a documented engine maximum.
    for (const [index, part] of parts.entries()) {
      assert(part.size.length === 3 && part.size.every(n => Number.isFinite(n) && n > 0 && n <= 24),
        path + ' part ' + index + ': invalid size ' + part.size)
    }
    assert(Array.isArray(parts) && parts.length >= 1 && parts.length <= 128,
      path + ': expected 1-128 parts')
  }
}
for (const {visual} of map.decorations) asset('models/'+visual+'.json')
for (const {prefab} of map.objects) {
  const post = asset('prefabs/'+prefab+'.json')
  asset('models/'+post.visual+'.json')
}
for (const sounds of Object.values(map.sound_sets))
  for (const sound of sounds) assert(world.files.includes('audio/'+sound+'.wav'))
const item = asset('items/'+asset('inventory.json').starter[0].kind+'.json')
asset('models/'+item.model+'.json')
const target = asset('mobs/target.json')
asset('models/'+target.model+'.json')
const {attack, ...movement} = target.behavior
for (const [key, value] of Object.entries({...movement, ...attack})) {
  if (typeof value === 'number') assert(value > 0, 'Expected positive target stat: ' + key)
}
assert(item.firearm.damage >= target.behavior.max_hp)
assert.equal(map.player_spawns.length,world.max_players)
assert.equal(map.mobs.target.length,4)
for (const [x,z] of map.mobs.target) {
  assert(Math.abs(z) < 17 && Math.abs(z) > 16)
  for (const [dx] of target.behavior.patrol_path)
    assert(Math.abs(x+dx)+target.behavior.body.sections[0].radius < 4)
}
console.log('Manifest, spawns, one-hit scoring setup and goal clearance passed.')
