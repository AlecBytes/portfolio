import diploma from "../../../public/diploma.webp"
import diplomaSmall from "../../../public/office/small/diploma.webp"
import family from "../../../public/office/family-portrait.webp"
import familySmall from "../../../public/office/small/family-portrait.webp"
import pond from "../../../public/office/pond.webp"
import pondSmall from "../../../public/office/small/pond.webp"
import pondDay from "../../../public/office/pond-day.webp"
import pondDaySmall from "../../../public/office/small/pond-day.webp"
import { isDaylit, localHour } from "./time"

// The pictures in the room. The small copies are as sharp as the homepage can show, and the
// expanded office replaces them with the full ones. Importing them gives each a URL that browsers
// can cache for good. Keep Three.js out of this file, which is part of the page.
export const pictures = {
    diploma: { small: diplomaSmall.src, full: diploma.src },
    family: { small: familySmall.src, full: family.src },
    pond: { small: pondSmall.src, full: pond.src },
    pondDay: { small: pondDaySmall.src, full: pondDay.src },
}

// Starts the downloads that the room asks for once it is built.
export const requestPictures = () => {
    const { diploma, family, pond, pondDay } = pictures
    const needed = [pond, diploma, family]
    if (isDaylit(localHour())) needed.push(pondDay)
    needed.forEach(({ small }) => {
        const image = new Image()
        // The Three.js loader asks the same way. Otherwise the browser could download each twice.
        image.crossOrigin = "anonymous"
        image.src = small
    })
}

// Replaces a texture's picture. If the new one cannot load, the old one stays.
export const sharpen = async (map, url) => {
    const image = new Image()
    image.src = url
    try {
        await image.decode()
    } catch {
        return
    }
    // The graphics card cannot resize a texture that it already holds.
    map.dispose()
    map.image = image
    map.needsUpdate = true
}
