-- Slot zero is the only mob. Signed owner stores id + 1, negative during
-- first-touch protection. The position sample is a separate shared integer.
local function restart(a)
    a.key, a.value = "owner", 0
    a.mob_id, a.mob_order = 0, "reset"
    a.hud = "Kickoff | Run to the centre spot"
    return a
end

return function(event, p, subject, world)
    if event == "join" then
        return {notice="Walk onto the pitch with a friend. First to three goals wins."}
    elseif event == "match_join" then
        return {hud="Waiting for kickoff | Two players minimum"}
    elseif event == "match_end" then
        return restart({notice="Full time! Walk back onto the pitch to play again."})
    elseif event == "match_start" then
        return restart({timer="play", after=0.1})
    end
    if event ~= "tick" and event ~= "timer" and event ~= "zone_enter" then return end
    if not p.in_match or p.team == nil then
        if event == "tick" and p.team == nil then return {hud=""} end
        return
    end
    local a = {timer="play", after=0.1}
    local owner = world.owner or 0
    local me = p.id + 1
    local x,z = p.x,p.z
    local blue = p.team == 0
    local aim = blue and "Orange" or "Blue"
    local mine = math.abs(owner) == me
    local inside = math.abs(x) <= 11 and math.abs(z) < 17
    if mine then
        local forward = blue and z or -z
        if math.abs(x) <= 3.9 and forward >= 17 and forward <= 19 then
            a.points, a.notice = 1, "GOAL! Back to the centre."
            return restart(a)
        end
        if not inside then
            a.notice = "Out of play"
            return restart(a)
        end
        a.hud = "Your ball | Run through the " .. aim .. " goal"
        -- Publish quarter-unit coordinates and team using one world write.
        if owner < 0 and (p.state.unlock or 0) <= p.seconds then
            a.key, a.value = "owner", me
        else
            local ix = math.floor(x*4+64.5)
            local iz = math.floor(z*4+80.5)
            a.key, a.value = "sample", (ix*256 + iz)*2 + p.team
        end
        return a
    end

    local take = false
    if owner == 0 then
        a.hud = "Kickoff | Take the centre spot, attack " .. aim
        take = x*x + z*z <= 1.44
    else
        local n = world.sample or 0
        local ally = n%2 == p.team
        local dx = x - (math.floor(n/512)-64)/4
        local dz = z - (math.floor(n/2)%256-80)/4
        local range = ally and 2.4 or 1.55
        take = inside and owner > 0 and dx*dx + dz*dz <= range*range
        a.hud = ally and "Move close to receive | Attack " .. aim or "Close down the carrier to tackle"
        if owner < 0 then a.hud = "First touch protected | Attack " .. aim end
    end
    if take then
        a.key, a.value = "owner", -me
        a.player_key, a.player_value = "unlock", p.seconds+2
        a.mob_id, a.mob_order = 0, "follow"
        a.hud = "Your ball | Attack " .. aim
    end
    return a
end
