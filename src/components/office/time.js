// The room's clock, shared by the scene and the time panel. Keep Three.js out of this file so the
// panel does not download it.
export const DAY = 1440

// The visitor's own time, in hours. The office opens at it.
export const localHour = () => {
    const now = new Date()
    return now.getHours() + now.getMinutes() / 60 + (now.getSeconds() + now.getMilliseconds() / 1000) / 3600
}

// The visitor's own calendar. Alec wears a Santa hat all month.
export const isDecember = () => new Date().getMonth() === 11

// Hours when the sun crosses the horizon outside the window.
export const SUNRISE = 6.5
export const SUNSET = 19.5

// Hours when the moon rises and sets behind the trees across the lake.
export const MOONRISE = 19.4
export const MOONSET = 6.6

// Hours of twilight before sunrise and after sunset. Beyond them the window shows only the night.
export const TWILIGHT = 1.5

export const isDaylit = (hour) => hour > SUNRISE - TWILIGHT && hour < SUNSET + TWILIGHT

export const presets = [
    { label: "Sunrise", minutes: 6 * 60 + 55 },
    { label: "Noon", minutes: 12 * 60 },
    { label: "Golden hour", minutes: 18 * 60 + 15 },
    { label: "Dusk", minutes: 20 * 60 + 5 },
    { label: "Night", minutes: 22 * 60 + 8 },
]

const phases = [
    [5.4, "Night"],
    [6.5, "First light"],
    [7.75, "Sunrise"],
    [11.5, "Morning"],
    [13.5, "Midday"],
    [17.25, "Afternoon"],
    [18.9, "Golden hour"],
    [19.6, "Sunset"],
    [20.9, "Dusk"],
    [24, "Night"],
]

export const phaseAt = (minutes) => phases.find(([end]) => minutes / 60 < end)[1]

export const formatTime = (minutes) => {
    const hour = Math.floor(minutes / 60)
    return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`
}
