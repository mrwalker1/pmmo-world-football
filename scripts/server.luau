-- Slot numbers alternate Blue and Orange. Keep IDs, never player snapshots.
local slots, scores = {}, {0,0}
local phase, deadline, owner, unlock = "waiting", 0, nil, 0
local colors = {"00c6ff","ff5846"}
local names = {"Blue","Orange"}
local function side(i) return 2 - i%2 end

-- Only event actions can order the passive ball in mob slot zero.
local visualOwner
local function handle(event,p,subject)
    if event == "join" then
        return {notice="Walk onto the pitch. First to three wins."}
    end
    if event ~= "tick" and not (event == "timer" and subject == "ball") then return end
    local a = {timer="ball",after=0.12}
    if owner == nil and visualOwner ~= nil then
        a.mob_id, a.mob_order = 0, "reset"
        visualOwner = nil
    elseif owner == p.id and visualOwner ~= owner then
        a.mob_id, a.mob_order = 0, "follow"
        visualOwner = owner
    end
    return a
end

local function step(tick,players)
    local present, active = {}, {}
    for _,p in pairs(players) do
        if p.hp > 0 and not p.seated and p.zones.pitch then
            present[p.id] = p
        else
            p.hud = "Walk onto the pitch to join"
            p.banner, p.suffix = {}, ""
        end
    end
    local count, changed = 0, false
    for i=1,4 do
        local id = slots[i]
        if id ~= nil then
            if present[id] then
                active[i], present[id] = present[id], nil
                count = count+1
            else
                changed = true
            end
        end
    end
    if changed then
        slots, active, count = {}, {}, 0
        for _,p in pairs(players) do
            if p.hp > 0 and not p.seated and p.zones.pitch then present[p.id] = p end
        end
        phase, owner, scores = "waiting", nil, {0,0}
    end
    for id,p in pairs(present) do
        count = count+1
        slots[count], active[count] = id,p
    end

    local function kickoff()
        owner, phase, deadline = nil, "ready", tick+HZ
        for i,p in pairs(active) do p.reset = "start"..i end
    end
    if phase == "waiting" and count >= 2 then
        phase, deadline = "countdown", tick+10*HZ
    elseif phase == "countdown" and tick >= deadline then
        kickoff()
    elseif phase == "ready" and tick >= deadline then
        phase = "play"
    elseif phase == "finish" and tick >= deadline then
        scores = {0,0}
        kickoff()
    end

    if phase == "play" then
        local carrier, team
        for i,p in pairs(active) do
            if p.id == owner then carrier,team = p,side(i) end
        end
        if carrier then
            if carrier.zones[team == 1 and "orange" or "blue"] then
                scores[team] = scores[team]+1
                owner = nil
                for _,p in pairs(active) do p.notice = names[team].." score!" end
                if scores[team] == 3 then
                    phase, deadline = "finish", tick+5*HZ
                else
                    kickoff()
                end
            elseif math.abs(carrier.x)>11 or math.abs(carrier.z)>=17 then
                for _,p in pairs(active) do p.notice="Out of play" end
                kickoff()
            end
        end
        if phase=="play" and (not carrier or tick>=unlock) then
            local nextId, best
            for i,p in pairs(active) do
                if p.id~=owner and math.abs(p.x)<=11 and math.abs(p.z)<17 then
                    local dx = p.x - (carrier and carrier.x or 0)
                    local dz = p.z - (carrier and carrier.z or 0)
                    local d = dx*dx+dz*dz
                    local range = not carrier and 1.2 or (side(i)==team and 2.4 or 1.55)
                    if d<=range*range and (not best or d<best) then
                        nextId, best = p.id,d
                    end
                end
            end
            if nextId ~= nil then owner, unlock = nextId, tick+1.5*HZ end
        end
    end

    local banner = {{{text="Blue "..scores[1],color=colors[1]},
                     {text="First to 3"},{text=scores[2].." Orange",color=colors[2]}}}
    for i,p in pairs(active) do
        local team = side(i)
        p.color, p.banner = colors[team], banner
        p.suffix = p.id==owner and " [BALL]" or ""
        if phase=="waiting" then p.hud="Waiting for another player"
        elseif phase=="countdown" then p.hud="Kickoff in "..math.ceil((deadline-tick)/HZ)
        elseif phase=="finish" then p.hud=names[scores[1]==3 and 1 or 2].." win! Rematch in "..math.ceil((deadline-tick)/HZ)
        elseif not owner then p.hud="Take the centre spot | Attack "..names[3-team]
        elseif p.id==owner then p.hud="Your ball | Run through the "..names[3-team].." goal"
        else p.hud="Close in on [BALL] to tackle or receive" end
    end
    return false
end
return handle, step
