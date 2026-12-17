-- Test harness only. Excluded from the engine manifest.
local world = {}
local function player(id,team)
    return {id=id,team=team,in_match=true,state={},seconds=0,x=0,z=0}
end
local blue,orange,mate = player(0,0),player(1,1),player(2,0)
local function run(p,event)
    local a = handle(event or "timer",p,"play",world) or {}
    if a.key then world[a.key]=a.value end
    if a.player_key then p.state[a.player_key]=a.player_value end
    return a
end
assert(run(blue,"match_start").value == 0)
assert(run(blue).mob_order == "follow")
run(blue)
assert(run(orange).mob_order == nil)
blue.seconds=2
run(blue)
mate.x=2
assert(run(mate).mob_order == "follow")
run(mate)
mate.seconds=2
run(mate)
orange.x=1
assert(run(orange).mob_order == "follow")
orange.z=-17.1
assert(run(orange,"zone_enter").points == 1)
assert(run(orange).points == nil)
run(blue)
blue.z=17
assert(run(blue).points == 1)
blue.z=0
run(blue)
blue.z=-17
assert(run(blue).points == nil and world.owner==0)
blue.z=0
run(blue)
blue.x=11.2
assert(run(blue).mob_order=="reset" and world.owner==0)
blue.in_match=false
assert(run(blue).timer==nil)
return "Match checks passed"
