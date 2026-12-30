// The stills that stand in for the room while it loads. scripts/office-previews.mjs draws them from
// the live room. Keep Three.js out of this file, which is part of the page and of that script.
export const PREVIEWS = {
    // Closer together around sunrise and sunset, when the light changes fastest. Each still serves
    // the time around it. After changing these, run npm run office:previews.
    times: [
        "0000", "0200", "0400", "0530", "0600", "0630", "0700", "0730", "0800", "0900", "1030",
        "1230", "1500", "1630", "1730", "1815", "1845", "1915", "1945", "2015", "2045", "2200",
    ],
    widths: [780, 1170],
    // The days of each holiday, as month and day. Its decorations are drawn on a transparent layer above
    // the still. The office opens with the same holiday, so this is the only list of dates.
    holidays: [
        { name: "christmas", from: 1201, to: 1230 },
        { name: "new-years-eve", from: 1231, to: 1231 },
        { name: "new-years-day", from: 101, to: 101 },
    ],
    folder: "/office/previews",
}

// The holiday on a date or null, and the srcset of the still and of the holiday's layer. It also runs
// inside the page before React does, so it may use nothing but its arguments.
const previewAt = ({ times, widths, holidays, folder }, date) => {
    const now = date.getHours() * 60 + date.getMinutes()
    const away = (time) => {
        const gap = Math.abs(Number(time.slice(0, 2)) * 60 + Number(time.slice(2)) - now)
        return Math.min(gap, 1440 - gap)
    }
    const time = times.reduce((best, next) => away(next) < away(best) ? next : best)
    const day = (date.getMonth() + 1) * 100 + date.getDate()
    const holiday = holidays.find(({ from, to }) => day >= from && day <= to)?.name ?? null
    const srcSet = (name) => widths.map((width) => `${folder}/${name}-${width}.webp ${width}w`).join(", ")
    return { holiday, room: srcSet(time), layer: holiday && srcSet(`${time}-${holiday}`) }
}

export const currentPreview = () => previewAt(PREVIEWS, new Date())

// By the visitor's own calendar.
export const currentHoliday = () => currentPreview().holiday

// For visitors without JavaScript.
export const NIGHT_PREVIEW = `${PREVIEWS.folder}/2200-1170.webp`

// Fills in the two images of the element before the script. The page is built ahead of time, so only
// the browser knows the visitor's hour, and waiting for React would leave the room empty.
export const PREVIEW_SCRIPT = `{const p=(${previewAt})(${JSON.stringify(PREVIEWS)},new Date()),[r,l]=document.currentScript.previousElementSibling.children;r.srcset=p.room;if(p.layer)l.srcset=p.layer}`
