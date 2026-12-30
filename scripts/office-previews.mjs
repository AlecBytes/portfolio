// Draws the stills that stand in for the 3D office while it loads. Start the site, then run
//   npm run office:previews [-- http://localhost:3000]
// It opens /office in the installed Chrome, once for each holiday and all at the same time, sets each time
// listed in previews.js and saves the opening frame. A still that looks the same as before keeps its file, so
// Git records only real changes.
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises"
import { chromium } from "playwright-core"
import sharp from "sharp"

// Older versions of Node.js cannot import a .js file that uses export, so it is read as text.
const source = await readFile(new URL("../src/components/office/previews.js", import.meta.url), "utf8")
const { PREVIEWS } = await import(`data:text/javascript,${encodeURIComponent(source)}`)

// The room opens with small pictures and then swaps in the full ones. This counts both.
const pictures = await readFile(new URL("../src/components/office/pictures.js", import.meta.url), "utf8")
const PICTURES = pictures.match(/^import .*\.webp"/gm).length

const site = process.argv[2] ?? "http://localhost:3000"
const folder = new URL(`../public${PREVIEWS.folder}/`, import.meta.url)

// The room fills 1170×1000 inside the padding of the stage, and is drawn at twice that size.
const SCALE = 2
const ROOM = { left: 8 * SCALE, top: 80 * SCALE, width: 1170 * SCALE, height: 1000 * SCALE }
const VIEWPORT = { width: 1186, height: 1160 }

// The day to draw each holiday on. The stills without decorations come from the visit in December, which has
// a full moon. The other nights have their own moon, but a layer holds only what the decorations change.
const DAYS = { christmas: [11, 24], "new-years-eve": [11, 31], "new-years-day": [0, 1] }
const PLAIN = "christmas"
const at = ([month, day], time) => new Date(2026, month, day, Number(time.slice(0, 2)), Number(time.slice(2)), 42)
// The foil balloons with the year, which would be wrong the next time around: the height of the top and bottom
// edge at the left and right end. They appear with the live room.
const YEAR = { left: 1525, right: 2030, top: [1025, 1118], bottom: [1225, 1320] }

const WEBP = { quality: 70, alphaQuality: 80, effort: 6 }
// A still counts as unchanged if no color is off by more than this, from 0 to 255, once shrunk to
// COMPARED pixels wide. To redraw one regardless, delete it first.
const TOLERANCE = 20
const COMPARED = 130

const raw = { width: ROOM.width, height: ROOM.height, channels: 4 }

// Keeps what the decorations change and clears the rest. Single pixels all over the room differ each
// time the graphics card draws, so a change counts only close to one that is at least as wide as a ribbon.
const cutLayer = async (plain, decorated) => {
    const NOISE = 12
    const { width, height } = raw
    // Blurs a mask and keeps what is still above a level, out of 255. A low level grows its shapes, and a
    // higher one drops specks.
    const spread = async (mask, radius, level) => {
        const blurred = await sharp(mask, { raw: { width, height, channels: 1 } })
            .blur(radius).toColourspace("b-w").raw().toBuffer()
        return blurred.map((value) => value >= level ? 255 : 0)
    }

    const changed = Buffer.alloc(width * height)
    for (let i = 0; i < changed.length; i++) {
        const isChanged = [0, 1, 2, 3].some((c) => Math.abs(plain[i * 4 + c] - decorated[i * 4 + c]) > NOISE)
        if (isChanged) changed[i] = 255
    }
    const nearby = await spread(await spread(changed, 4, 48), 16, 3)
    const edges = await spread(changed, 2, 3)

    const isYear = (x, y) => {
        const along = (x - YEAR.left) / (YEAR.right - YEAR.left)
        const edge = ([from, to]) => from + (to - from) * along
        return along >= 0 && along <= 1 && y >= edge(YEAR.top) && y <= edge(YEAR.bottom)
    }
    const cut = Buffer.alloc(decorated.length)
    for (let i = 0; i < changed.length; i++) {
        if (nearby[i] && edges[i] && !isYear(i % width, Math.floor(i / width))) decorated.copy(cut, i * 4, i * 4, i * 4 + 4)
    }
    return cut
}

const looksLike = async (file, next) => {
    // Read first, because sharp keeps a file open on Windows.
    const old = await readFile(file).catch(() => null)
    if (!old) return false
    const [a, b] = await Promise.all([old, next].map((picture) => (
        sharp(picture).ensureAlpha().flatten({ background: "#808080" }).resize(COMPARED).raw().toBuffer()
    )))
    return a.length === b.length && a.every((value, i) => Math.abs(value - b[i]) <= TOLERANCE)
}

const save = async (name, pixels) => {
    const files = await Promise.all(PREVIEWS.widths.map(async (width) => ({
        file: new URL(`${name}-${width}.webp`, folder),
        picture: await sharp(pixels, { raw }).resize(width).webp(WEBP).toBuffer(),
    })))
    const isSame = (await Promise.all(files.map(({ file, picture }) => looksLike(file, picture)))).every(Boolean)
    if (!isSame) await Promise.all(files.map(({ file, picture }) => writeFile(file, picture)))
    const sizes = files.map(({ picture }) => `${Math.round(picture.length / 1024)} KB`).join(", ")
    console.log(`${isSame ? "same   " : "changed"} ${name} (${sizes})`)
}

const isUp = await fetch(new URL("/office", site)).then(({ ok }) => ok, () => false)
if (!isUp) {
    console.error(`Nothing answers at ${site}/office. Start the site with npm run dev, or pass its address.`)
    process.exit(1)
}

const browser = await chromium.launch({ channel: "chrome", args: ["--ignore-gpu-blocklist"] })

const drawHoliday = async (holiday) => {
    const day = DAYS[holiday]
    // Reduced motion holds the room at its opening frame.
    const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: SCALE, reducedMotion: "reduce" })
    await page.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext
        // Lets the canvas be read after it is drawn.
        HTMLCanvasElement.prototype.getContext = function (type, options) {
            return getContext.call(this, type, type === "webgl2" ? { ...options, preserveDrawingBuffer: true } : options)
        }
    })
    const loaded = new Set()
    page.on("requestfinished", (request) => /\/media\/.*\.webp$/.test(request.url()) && loaded.add(request.url()))
    // Noon first, so that the room loads its day picture.
    await page.clock.setFixedTime(at(day, "1200"))
    await page.goto(new URL("/office", site).href)

    const press = (name) => page.getByRole("button", { name, exact: true }).click()
    const capture = async () => {
        const url = await page.evaluate(async () => {
            for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
            return document.querySelector(".office-stage canvas").toDataURL()
        })
        return Buffer.from(url.split(",")[1], "base64")
    }
    const captureAt = async (time) => {
        await page.clock.setFixedTime(at(day, time))
        await press("My time")
        return capture()
    }
    const decode = (picture) => sharp(picture).extract(ROOM).ensureAlpha().raw().toBuffer()

    await press("Set time")
    // A picture that is swapped halfway would look like a decoration.
    for (let i = 0; loaded.size < PICTURES; i++) {
        if (i === 300) throw new Error(`Only ${loaded.size} of the ${PICTURES} pictures in the room loaded.`)
        await page.waitForTimeout(100)
    }
    await page.waitForTimeout(500)

    const decorated = []
    for (const time of PREVIEWS.times) decorated.push(await captureAt(time))

    await press("Holiday")
    await press("None")
    await press("Set time")
    // Each still is saved while the next is drawn, and no faster, because the pictures fill the memory.
    let saving = null
    for (const [i, time] of PREVIEWS.times.entries()) {
        const picture = await captureAt(time)
        await saving
        saving = (async () => {
            const plain = await decode(picture)
            if (holiday === PLAIN) await save(time, plain)
            await save(`${time}-${holiday}`, await cutLayer(plain, await decode(decorated[i])))
        })()
    }
    await saving
    await page.close()
}

const names = PREVIEWS.holidays.map(({ name }) => name)
try {
    await mkdir(folder, { recursive: true })
    await Promise.all(names.map(drawHoliday))
} finally {
    await browser.close()
}

// Times and holidays that are no longer listed.
for (const file of await readdir(folder)) {
    const [, time, holiday] = file.match(/^(\d{4})(?:-(.+))?-\d+\.webp$/) ?? []
    if (!time || (PREVIEWS.times.includes(time) && (!holiday || names.includes(holiday)))) continue
    await unlink(new URL(file, folder))
    console.log(`removed ${file}`)
}
