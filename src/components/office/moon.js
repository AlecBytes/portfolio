// The moon's real phase, shared by the scene and the time panel. Keep Three.js out of this file,
// which is part of the page.
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)
const CYCLE_MS = 29.530588853 * 24 * 60 * 60 * 1000

const names = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"]

// age runs from 0 at new moon through 0.5 at full moon to 1. It stops short of both ends, so that a
// thin crescent stays at new moon and the night always has its moon. lit is the bright part of the disc.
export const moonPhase = (date = new Date()) => {
    const age = ((((date - NEW_MOON) / CYCLE_MS) % 1) + 1) % 1
    const shown = Math.min(0.87, Math.max(0.13, age))
    return { age: shown, lit: (1 - Math.cos(2 * Math.PI * shown)) / 2, name: names[Math.round(age * 8) % 8] }
}
