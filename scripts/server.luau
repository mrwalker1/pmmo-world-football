return function(event, player, subject, world)
    local goals = world.goals or 0
    if event == "join" then
        return {notice = "Penalty Club | Fire from the white spot at either goal target. Team score " .. goals .. "/5"}
    end
    if event == "kill" and subject == "target" then
        goals = goals + 1
        if goals >= 5 then
            return {key = "goals", value = 0, notice = "GOAL! Five scored! New round starts now."}
        end
        return {key = "goals", value = goals, notice = "GOAL! Team score " .. goals .. "/5"}
    end
end
