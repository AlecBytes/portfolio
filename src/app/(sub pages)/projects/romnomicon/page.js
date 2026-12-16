import Image from "next/image";
import Link from "next/link";
import bg from "../../../../../public/background/projects-background.png";
import Button from "@/components/Button";
import { projectsData } from "../../../data";
import { pageMetadata } from "../../../metadata";

const project = projectsData.find(({ id }) => id === "romnomicon");
const download = project.links.find(({ label }) => label === "Download Beta");
const demoUrl = project.links.find(({ label }) => label === "Live demo").href;

export const metadata = pageMetadata({
  title: "ROMnomicon",
  description:
    "How and why Alec Patterson is building ROMnomicon, a retro game library and SD card manager, with Angular, TypeScript, Rust, and Tauri.",
  path: "/projects/romnomicon",
});

// Only list features that are publicly documented or visible in the web demo.
const features = [
  ["Library", "Import, identify, deduplicate, and verify games while preserving the original files. Identification works offline using file hashes."],
  ["Curated lists", "Build reusable game selections for different handhelds, players, or card sizes."],
  ["SD cards", "Register cards, link them to a handheld and firmware, track storage, and eject them safely."],
  ["Compare and transfer", "Preview what a card is missing, then copy it with verified transfers."],
  ["Firmware", "Install and configure MinUI on supported Miyoo Mini Plus and Mini Flip cards."],
  ["Saves", "Keep each player's progress separate, with versioned backups to restore or export."],
];

const Section = ({ title, children }) => (
  <section className="custom-bg project-card rounded-xl p-6 sm:p-8 space-y-4">
    <h2 className="font-semibold text-xl md:text-2xl text-accent">{title}</h2>
    <div className="font-light text-sm md:text-base space-y-4">{children}</div>
  </section>
);

function ProjectActions() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button href={download.href} target="_blank" rel="noopener noreferrer">{download.label}</Button>
      <Button href={demoUrl} target="_blank" rel="noopener noreferrer">Try the live demo</Button>
    </div>
  );
}

export default function RomnomiconCaseStudy() {
  return (
    <>
      <Image
        src={bg}
        priority
        sizes="100vw"
        alt=""
        className="-z-50 fixed top-0 left-0 w-full h-full object-cover object-center opacity-50"
      />

      <article className="w-full max-w-4xl space-y-6 md:space-y-8">
        <header className="text-center space-y-3">
          <h1 className="font-bold text-4xl xs:text-5xl sm:text-6xl text-accent">{project.name}</h1>
          <p>{project.tagline}</p>
          <p className="text-sm text-foreground/80">
            {project.status} | {project.date}
          </p>
          <p className="text-sm text-foreground/80">{project.stack.join(", ")}</p>
          <ProjectActions />
        </header>

        <figure className="space-y-2">
          <Image
            {...project.image}
            alt={project.image.alt}
            priority
            sizes="(min-width: 896px) 896px, 100vw"
            className="w-full h-auto rounded-xl border border-accent/30"
          />
          <figcaption className="text-center text-sm text-foreground/80">
            Managing SD cards in the web demo, with simulated data
          </figcaption>
        </figure>

        <Section title="Why I built it">
          <p>
            I bought several Miyoo Mini Plus and Mini Flip handhelds as gifts and wanted each one to be easy to use, with its own curated selection of games. That meant trying firmware options and copying the same files between SD cards, over and over.
          </p>
          <p>
            What started as a small utility has grown into an app for managing the game library, the cards, the firmware, and the saves.
          </p>
        </Section>

        <Section title="What it does">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            {features.map(([name, description]) => (
              <div key={name}>
                <dt className="font-semibold">{name}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <p>
            These features belong to the Windows desktop app, which is still in development. Some save layouts have not been tested on a real card yet. The web demo runs the interface with simulated files, cards, and devices.
          </p>
        </Section>

        <Section title="Architecture">
          <p>
            The interface is written in Angular and TypeScript and talks to its backend through one shared, typed interface. On the desktop, Tauri connects it to a Rust backend that handles file operations, hashing, and verified transfers, with SQLite storing the library and its metadata.
          </p>
          <p>
            In the browser, an in-memory implementation takes the backend&apos;s place. The demo runs the same interface as the desktop app without a server or access to your files.
          </p>
        </Section>

        <Section title="Designing for safe changes">
          <p>
            Overwriting a card or a save is hard to undo. Card setup shows what will be added, replaced, or renamed before anything is written, and restoring a save takes a review and a confirmation.
          </p>
        </Section>

        <Section title="AI-assisted engineering">
          <p>
            I use Claude Code and OpenAI Codex across my projects. My workflow emphasizes context management, rapid prototyping, and iterative refinement, with maintainable software as the goal.
          </p>
        </Section>

        <section className="custom-bg project-card rounded-xl p-6 sm:p-8 space-y-4 text-center">
          <h2 className="font-semibold text-xl md:text-2xl text-accent">Windows beta and web demo</h2>
          <p className="font-light text-sm md:text-base">
            Download the portable ZIP for Windows x64. Check the <a className="text-accent hover:underline" href="https://github.com/AlecBytes/romnomicon/releases/tag/v1.3.0">release notes and checksums</a> before running the unsigned app.
          </p>
          <p className="font-light text-sm md:text-base">
            Try the app in your browser with nothing to install. Everything is simulated, and your changes reset when you refresh. It works best on a desktop-sized screen.
          </p>
          <ProjectActions />
          <p className="text-xs text-foreground/80">
            ROMnomicon is an independent project. It does not distribute games or BIOS files and is not affiliated with any console maker or game publisher.
          </p>
        </section>

        <p className="text-center">
          <Link href="/projects" className="text-accent hover:underline">All projects</Link>
        </p>
      </article>
    </>
  );
}
