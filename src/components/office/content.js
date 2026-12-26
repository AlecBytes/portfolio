import { projectsData, socialLinks } from "@/app/data"

const projectLink = (projectId, linkLabel) =>
    projectsData.find(({ id }) => id === projectId).links.find(({ label }) => label === linkLabel).href

// The ids match the targets in scene/room.js.
export const VIOLIN = 11
export const DIPLOMA = 8
export const WATCH = 13
export const MUSIC = 14
export const PLAY = 15

export const objectDetails = {
    0: {
        title: "Portfolio",
        description: "Software projects and experience",
        link: { label: "View projects", href: "/projects" },
    },
    1: {
        title: "ROMnomicon",
        description: "Curate a retro game library and sync it to SD cards.",
        link: { label: "Try the demo", href: projectLink("romnomicon", "Live demo") },
        // The controller used to open MinPoke. It is made for handhelds too.
        more: { label: "See also MinPoke", href: projectLink("minpoke", "Details") },
    },
    2: {
        title: "Aligner Tray Tracker",
        description: "Track aligner wear time and tray changes.",
        link: { label: "Try the demo", href: projectLink("aligner-tracker", "Live demo") },
    },
    3: {
        title: "MinPoke",
        description: "Explore Pokémon game data on a retro handheld.",
        link: { label: "View repository", href: projectLink("minpoke", "Source") },
    },
    4: {
        title: "GitHub",
        description: "Browse my repositories and contributions.",
        link: { label: "Visit GitHub", href: socialLinks.find(({ label }) => label === "GitHub").href },
    },
    5: {
        title: "Red-footed tortoise",
        description: "One of my three red-footed tortoises has claimed the warmest spot in the office.",
    },
}

// Actions play out in the 3D scene. The rest open a dialog. A pet is listed only while it is drawn.
export const roomObjects = [
    { id: 0, label: "Portfolio" },
    { id: 1, label: "ROMnomicon" },
    { id: 2, label: "Aligner Tray Tracker" },
    { id: 3, label: "MinPoke" },
    { id: 4, label: "GitHub" },
    { id: 5, label: "Red-footed tortoise", pet: "tortoise" },
    { id: DIPLOMA, label: "My diploma" },
    { id: VIOLIN, label: "My musical background" },
    { id: 6, label: "Pet the Chi-Poo", isAction: true, pet: "dog" },
    { id: PLAY, label: "Start or stop playing a game", isAction: true },
    { id: 9, label: "Take a stretch break", isAction: true },
    { id: 10, label: "Practice putting", isAction: true },
    { id: 12, label: "Turn the desk lamp on or off", isAction: true },
    { id: WATCH, label: "Set the time of day", isAction: true },
    { id: MUSIC, label: "Turn the music on or off", isAction: true },
]
