local currentResource = GetCurrentResourceName()

---@return string[]
local function getStartedResources()
    local resources = {}

    for i = 0, GetNumResources() - 1 do
        local name = GetResourceByFindIndex(i)

        if name and name ~= currentResource and GetResourceState(name) == 'started' then
            resources[#resources + 1] = name
        end
    end

    return resources
end

-- The loading screen reads this as window.nuiHandoverData.resources
AddEventHandler('playerConnecting', function(_, _, deferrals)
    deferrals.handover({ resources = getStartedResources() })
end)
