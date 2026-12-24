const { ref, watch } = Vue

const audio = document.getElementById('audio')
audio.volume = 0.05

const snow = (() => {
    const canvas = document.getElementById('snow')
    const ctx = canvas.getContext('2d')
    let flakes = []
    let frame = null

    function makeFlake(anywhere) {
        return {
            x: Math.random() * canvas.width,
            y: anywhere ? Math.random() * canvas.height : -10,
            radius: Math.random() * 2.2 + 0.6,
            speed: Math.random() * 0.8 + 0.4,
            drift: Math.random() * 0.6 - 0.3,
            phase: Math.random() * Math.PI * 2,
            alpha: Math.random() * 0.5 + 0.35,
        }
    }

    function resize() {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight

        const count = Math.round((canvas.width * canvas.height) / 12000)
        flakes = Array.from({ length: count }, () => makeFlake(true))
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        for (const flake of flakes) {
            flake.phase += 0.01
            flake.y += flake.speed
            flake.x += flake.drift + Math.sin(flake.phase) * 0.3

            if (flake.y > canvas.height + 5) Object.assign(flake, makeFlake(false))

            ctx.beginPath()
            ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
            ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`
            ctx.fill()
        }

        frame = requestAnimationFrame(draw)
    }

    function start() {
        if (frame) return
        canvas.style.display = ''
        frame = requestAnimationFrame(draw)
    }

    function stop() {
        cancelAnimationFrame(frame)
        frame = null
        canvas.style.display = 'none'
    }

    window.addEventListener('resize', resize)
    resize()

    return { start, stop }
})()

// Text shown on the screen: edit it here

const load = Vue.createApp({
    setup() {
        const audioplay = ref(true)
        const autoplay = ref(true)
        const snowfall = ref(true)

        watch(audioplay, (on) => (on ? audio.play() : audio.pause()))
        watch(snowfall, (on) => (on ? snow.start() : snow.stop()))
        snow.start()

        return {
            TipsTitle: 'Welcome to Ascend',
            Tips: [
                {
                    title: 'Welcome to Ascend FiveM',
                    text: 'Sit back while the city loads in. This only takes a while on your first visit.',
                },
                {
                    title: 'New in town?',
                    text: 'Head to City Hall to pick up your ID and find your first job.',
                },
                {
                    title: 'Running on empty?',
                    text: 'Grab the nozzle at any fuel pump, attach it to your car and fill up.',
                },
                {
                    title: 'Know your keys',
                    text: 'The default keybinds are listed on the right. You can change them in your GTA key settings under FiveM.',
                },
            ],

            DownloadTitle: 'Downloading Ascend',
            DownloadDesc: "Hold tight while we download everything you need to play on Ascend.\n\nOnce it's done you'll be placed into the city and this screen will close. Please don't close the game.",

            SettingsTitle: 'Settings',
            AudioDesc: 'Play or pause the loading music.',
            AutoPlayDesc: 'Cycle through tips and keybinds automatically.',
            SnowDesc: 'Show or hide the falling snow.',

            KeybindTitle: 'Default Keybinds',
            Keybinds: [
                [
                    { key: 'TAB', label: 'Open Inventory', wide: true },
                    { key: 'Tilde', label: 'Cycle Proximity' },
                    { key: 'M', label: 'Open Phone' },
                    { key: 'B', label: 'Toggle Seat Belt' },
                    { key: 'LALT', label: 'Open Target Menu', wide: true },
                    { key: 'F1', label: 'Radial Menu' },
                    { key: 'I', label: 'Open Hud Menu' },
                    { key: 'LALT', label: 'Talk Over Radio', wide: true },
                ],
                [
                    { key: 'L', label: 'Vehicle Locks' },
                    { key: 'G', label: 'Toggle Engine' },
                    { key: 'B', label: 'Pointer Emote' },
                    { key: 'HOME', label: 'Open Scoreboard', wide: true },
                    { key: 'Z', label: 'Keybind Slots' },
                    { key: 'X', label: 'Hands Up Emote' },
                    { key: 'NUM', label: 'Use Item Slots', wide: true },
                    { key: 'Y', label: 'Cruise Control' },
                ],
            ],

            tipSlide: ref(0),
            keySlide: ref(0),
            audioplay,
            autoplay,
            snowfall,
            download: ref(false),
            settings: ref(false),
        }
    },
})

load.use(Quasar, { config: { dark: true } })
load.mount('#loading-main')
