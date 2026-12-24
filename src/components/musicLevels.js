// How loud the bass, mids and highs of the site music are at any moment, measured ahead of time by
// scripts/music-levels.html. Reading a file keeps the audio element's own playback untouched.
const BANDS = ["bass", "mid", "high", "beat"]

let request = null
let track = null

const decode = (text) => Uint8Array.from(atob(text), (character) => character.charCodeAt(0))

export const loadMusicLevels = (url) => {
    request ??= fetch(url)
        .then((response) => {
            if(!response.ok) throw new Error(`${response.status} ${url}`)
            return response.json()
        })
        .then((data) => {
            track = {...data, ...Object.fromEntries(BANDS.map((name) => [name, decode(data[name])]))}
        })
        .catch((error) => {
            // The music still plays and the speakers stay still. The next play tries again.
            request = null
            console.warn("The office speakers cannot follow the music.", error)
        })
}

// Each from 0 to 1, or null until the levels have loaded.
export const getLevelsAt = (seconds) => {
    if(!track) return null
    const last = track.bass.length - 1
    const position = Math.min(seconds * track.rate, last)
    const index = Math.floor(position)
    const next = Math.min(index + 1, last)
    return Object.fromEntries(BANDS.map((name) => {
        const levels = track[name]
        return [name, (levels[index] + (levels[next] - levels[index]) * (position - index)) / 255]
    }))
}
