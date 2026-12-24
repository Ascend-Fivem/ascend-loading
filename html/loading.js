// Loading bar and status, driven by the events FiveM posts to the loading screen:
// https://docs.fivem.net/docs/scripting-manual/nui-development/loading-screens/
// Loaded without defer so it is listening before the CDN scripts arrive.
// Open index.html?demo in a browser to see it run without FiveM.

(() => {
    const fill = document.getElementById('progress-fill')
    const pct = document.getElementById('progress-pct')
    const status = document.getElementById('progress-status')
    const counter = document.getElementById('progress-count')

    let fraction = 0
    let hasLoadProgress = false
    let stepsDone = 0
    let stepsTotal = 0
    let lastText = ''
    let matched = ''
    let matchedAt = 0
    let renderQueued = false
    const seen = new Set()

    // The server sends the started resources through deferrals.handover (server.lua)
    function resourceList() {
        return window.nuiHandoverData?.resources ?? []
    }

    function isNameChar(char) {
        return char !== undefined && /[\w-]/.test(char)
    }

    function mentions(text, name) {
        let idx = text.indexOf(name)

        while (idx !== -1) {
            if (!isNameChar(text[idx - 1]) && !isNameChar(text[idx + name.length])) return true
            idx = text.indexOf(name, idx + 1)
        }

        return false
    }

    function findResource(text) {
        let best = ''

        for (const name of resourceList()) {
            if (name.length > best.length && mentions(text, name)) best = name
        }

        return best
    }

    function fileName(path) {
        const parts = path.split(/[\\/:]/).filter(Boolean)
        return parts[parts.length - 1] || path
    }

    function note(text) {
        if (typeof text !== 'string' || text === '') return

        const name = findResource(text)

        if (name) {
            matched = name
            matchedAt = Date.now()
            seen.add(name)
        }
    }

    function setFraction(value) {
        if (typeof value !== 'number' || Number.isNaN(value)) return
        fraction = Math.max(fraction, Math.min(1, value))
    }

    function render() {
        renderQueued = false

        const percent = Math.round(fraction * 100)
        fill.style.width = `${percent}%`
        pct.textContent = `${percent}%`

        const list = resourceList()

        if (list.length === 0) {
            if (lastText) status.textContent = lastText
            return
        }

        const reached = Math.min(list.length, Math.max(seen.size, Math.round(fraction * list.length)))
        const recentMatch = matched && Date.now() - matchedAt < 2000
        const name = recentMatch ? matched : list[Math.min(list.length - 1, reached)]

        status.textContent = fraction >= 1 ? 'Starting the city' : `Loading ${name}`
        counter.textContent = `${reached} / ${list.length} resources`
    }

    function queueRender() {
        if (renderQueued) return
        renderQueued = true
        requestAnimationFrame(render)
    }

    function step() {
        stepsDone += 1
        if (!hasLoadProgress && stepsTotal > 0) setFraction(stepsDone / stepsTotal)
    }

    const handlers = {
        loadProgress(data) {
            if (!hasLoadProgress) {
                hasLoadProgress = true
                fraction = 0
            }

            setFraction(data.loadFraction)
        },

        startInitFunctionOrder(data) {
            stepsTotal += data.count || 0
        },

        initFunctionInvoking(data) {
            step()
            note(data.name)
            lastText = `Initialising ${data.name}`
        },

        startDataFileEntries(data) {
            stepsTotal += data.count || 0
        },

        onDataFileEntry(data) {
            step()
            note(data.name)
            lastText = `Loading ${fileName(data.name)}`
        },

        onLogLine(data) {
            note(data.message)
            lastText = data.message
        },
    }

    window.addEventListener('message', (event) => {
        const handler = handlers[event.data?.eventName]
        if (!handler) return

        handler(event.data)
        queueRender()
    })

    if (new URLSearchParams(location.search).has('demo')) {
        const demoResources = [
            'oxmysql', 'ox_lib', 'ascend-base', 'ox_target', 'ox_inventory', 'ascend-hud',
            'ascend-phone', 'ascend-garages', 'ascend-fuel', 'ascend-policejob', 'ascend-ambulancejob',
            'ascend-mechanicjob', 'ascend-houses', 'illenium-appearance', 'pma-voice', 'bob74_ipl',
        ]
        window.nuiHandoverData = { resources: demoResources }

        let tick = 0
        const timer = setInterval(() => {
            tick += 1
            const name = demoResources[Math.floor(tick / 6) % demoResources.length]
            window.postMessage({ eventName: 'onDataFileEntry', name: `resources:/${name}/stream/${name}.ytyp`, type: 0, isNew: true }, '*')
            window.postMessage({ eventName: 'loadProgress', loadFraction: tick / 100 }, '*')

            if (tick >= 100) clearInterval(timer)
        }, 120)
    }
})()
