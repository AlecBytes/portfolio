import Image from "next/image";
import Link from "next/link";
import Button from "@/components/Button";
import { projectsData } from "@/app/data";

const project = projectsData.find(({ id }) => id === "minpoke");
const sourceUrl = project.links.find(({ label }) => label === "Source").href;
const releasesUrl = sourceUrl + "/releases";

const Section = ({ title, children }) => (
  <section className="custom-bg page-card rounded-xl p-6 sm:p-8 space-y-4">
    <h2 className="font-semibold text-xl md:text-2xl text-accent">{title}</h2>
    <div className="font-light text-sm md:text-base space-y-4">{children}</div>
  </section>
);

const Screenshots = ({ items }) => (
  <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4 sm:gap-6 max-w-2xl mx-auto">
    {items.map(([name, caption]) => {
      const src = "/projects/minpoke/" + name + ".png";
      return (
        <figure key={name} className="w-full max-w-[320px] mx-auto space-y-2">
          <a href={src} target="_blank" rel="noopener noreferrer" aria-label={"Open " + caption + " screenshot in a new tab"} className="block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
            <Image src={src} alt={caption} width={240} height={160} unoptimized className="w-full h-auto rounded-lg border border-accent/30 [image-rendering:pixelated]" />
          </a>
          <figcaption className="on-graph w-fit mx-auto text-center text-sm text-foreground/80">{caption}</figcaption>
        </figure>
      );
    })}
  </div>
);

const Actions = () => (
  <div className="flex flex-wrap justify-center gap-3">
    <Button href={releasesUrl} target="_blank" rel="noopener noreferrer">Download preview</Button>
    <Button href={sourceUrl} target="_blank" rel="noopener noreferrer">View source on GitHub</Button>
  </div>
);

export default function MinPokeDetails() {
  return (
    <article className="home-container !max-w-4xl pt-10 pb-10 space-y-6 md:space-y-8">
      <header className="home-hero-copy items-center text-center !gap-3">
        <h1 className="font-bold text-4xl xs:text-5xl sm:text-6xl">{project.name}</h1>
        <p>{project.tagline}</p>
        <p className="on-graph text-sm text-foreground/80">Preview available | {project.date}</p>
        <p className="on-graph text-sm text-foreground/80">{project.stack.join(", ")}</p>
        <Actions />
      </header>
      <Section title="Why I built it">
        <p>I enjoy playing Pokémon on retro handhelds and wanted a reference I could use directly on the same device, without reaching for my phone or needing an internet connection.</p>
        <p>MinPoke started as an idea for a native MinUI app. I changed direction to a standalone Game Boy Advance homebrew ROM so it could run through existing GBA emulators instead of being tied to one handheld or firmware.</p>
      </Section>
      <Screenshots items={[["home", "Home menu"], ["game-selection", "All eleven game editions"]]} />
      <Section title="What it does">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          {[
            ["Pokédex", "Search regional and National Pokédexes, with sorting and type filters."],
            ["Pokémon details", "Review stats, evolutions, learnsets and defensive matchups."],
            ["Type matchups", "Check offensive and defensive matchups for the selected generation."],
            ["Moves", "Look up move details, TM/HM lists and compatible Pokémon."],
            ["Locations", "Find known wild encounters and version availability."],
            ["Controller navigation", "Browse using handheld controls, entirely offline."],
          ].map(([name, description]) => (
            <div key={name}><dt className="font-semibold">{name}</dt><dd>{description}</dd></div>
          ))}
        </dl>
      </Section>
      <Screenshots items={[["controller-search", "Controller search for Deoxys"], ["pokedex-stats", "Deoxys stats"], ["charizard-defense", "Charizard defensive matchups"], ["eevee-evolution", "Eevee evolution branches"]]} />
      <Section title="Designed for retro handhelds">
        <p>The interface is designed around the GBA&apos;s 240 × 160 display and physical controls. The goal is to make useful information easy to read and navigate on a small screen without a touchscreen, account or network connection.</p>
        <p>Reference data lives inside the ROM, so the app works offline and does not require a separate Pokémon game ROM.</p>
      </Section>
      <Screenshots items={[["type-chart", "Generation III type chart"], ["move-details", "Shadow Ball move details"], ["learnset", "Learnset methods"], ["location-encounters", "Route 1 encounters"]]} />
      <Section title="Three generations, eleven games">
        <p>Each edition uses its own generation-specific rules and reference data rather than applying modern Pokémon mechanics to older games.</p>
        <dl className="space-y-2">
          <div><dt className="font-semibold">Generation I</dt><dd>Red, Blue, Yellow</dd></div>
          <div><dt className="font-semibold">Generation II</dt><dd>Gold, Silver, Crystal</dd></div>
          <div><dt className="font-semibold">Generation III</dt><dd>Ruby, Sapphire, Emerald, FireRed, LeafGreen</dd></div>
        </dl>
      </Section>
      <Screenshots items={[["red-magnemite", "Generation I: Magnemite stats"], ["gold-stats", "Generation II: Chikorita stats"]]} />
      <Section title="Engineering and architecture">
        <p>MinPoke is built in C++ with Butano for the Game Boy Advance. A Python build pipeline transforms reference data for the supported editions into data packaged in a single standalone ROM. GitHub Actions supports the build workflow.</p>
        <p>Choosing the GBA as the target means working within a constrained hardware environment and designing the interface, data representation and navigation around those limits.</p>
      </Section>
      <Section title="AI-assisted engineering">
        <p>I use AI coding agents to help implement and iterate on the application. My focus is on defining requirements, choosing the architecture, reviewing results and validating the behavior through emulator testing.</p>
      </Section>
      <section className="custom-bg page-card rounded-xl p-6 sm:p-8 space-y-4 text-center">
        <h2 className="font-semibold text-xl md:text-2xl text-accent">Download and compatibility</h2>
        <p className="font-light text-sm md:text-base">MinPoke is available as a preview. Download the release ZIP, extract MinPoke.gba and launch it in a GBA emulator or copy it into your handheld&apos;s GBA library.</p>
        <p className="font-light text-sm md:text-base">All eleven editions have been tested in desktop mGBA. The Miyoo Mini Plus, Mini Flip and GKD Pixel 2 are target devices; individual hardware verification is still pending in the project documentation.</p>
        <Actions />
        <p className="text-sm"><a className="text-accent hover:underline" href={sourceUrl + "/blob/main/docs/SCREENSHOTS.md"} target="_blank" rel="noopener noreferrer">More screenshots</a>{" · "}<a className="text-accent hover:underline" href={sourceUrl + "/blob/main/docs/TESTING.md"} target="_blank" rel="noopener noreferrer">Installation and testing guide</a></p>
        <p className="text-xs text-foreground/80">MinPoke is an independent GPLv3 fan project and is not affiliated with Nintendo, Game Freak or The Pokémon Company. <a href={sourceUrl + "/blob/main/docs/REFERENCES.md"} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">References and notices</a>.</p>
      </section>
      <p className="text-center"><Link href="/projects" className="on-graph text-accent hover:underline">All projects</Link></p>
    </article>
  );
}
