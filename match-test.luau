local function player(id,x,z)
    return {id=id,x=x,z=z,hp=100,seated=false,zones={pitch=true}}
end
local b,o,m = player(0,0,-5),player(1,0,5),player(2,-3,-4)
local all={b}
step(0,all)
assert(b.hud=="Waiting for another player")
all={b,o,m}
step(1,all)
-- Discover team assignment from the named reset, independent of iteration order.
step(601,all)
for _,p in pairs(all) do
    if p.reset=="start1" then b=p elseif p.reset=="start2" then o=p else m=p end
end
assert(b.color==m.color and b.color~=o.color)
b.x,b.z,o.x,o.z,m.x,m.z=0,0,0,5,-3,-4
step(661,all)
assert(handle("tick",b,"").mob_order=="follow")
o.z=1
step(662,all)
assert(b.suffix==" [BALL]")
step(751,all)
assert(handle("timer",o,"ball").mob_order=="follow")
o.z,o.zones.blue=-17,true
step(752,all)
assert(o.banner[1][3].text=="1 Orange")
assert(handle("tick",b,"").mob_order=="reset")
o.z,o.zones.blue=5,nil
step(812,all)
m.x,m.z=2,0
step(902,all)
assert(m.suffix==" [BALL]")
m.x=11.2
step(903,all)
assert(m.notice=="Out of play")
m.x,m.z=-3,-4
for i=1,3 do
    b.z,b.zones.orange=0,nil
    step(903+61*i-1,all)
    b.z,b.zones.orange=17,true
    step(903+61*i,all)
    assert(b.banner[1][1].text=="Blue "..i)
end
assert(b.hud=="Blue win! Rematch in 5")
step(1386,all)
assert(b.banner[1][1].text=="Blue 0")
step(1387,{o})
assert(o.hud=="Waiting for another player")
return "Kickoff, protection, tackle, pass, goals, out, win, rematch and departure passed"
