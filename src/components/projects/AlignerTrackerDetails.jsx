import Image from "next/image";
import Link from "next/link";
import Button from "@/components/Button";
import { projectsData } from "@/app/data";

const project = projectsData.find(({ id }) => id === "aligner-tracker");
const demoUrl = project.links.find(({ label }) => label === "Live demo").href;
const sourceUrl = project.links.find(({ label }) => label === "Source").href;

const screenshots = [
  { src: "/projects/aligner-tracker/tray-in.png", alt: "Aligner Tracker with trays in", caption: "Trays in" },
  { src: "/projects/aligner-tracker/tray-out.png", alt: "Aligner Tracker with trays out", caption: "Trays out" },
  { src: "/projects/aligner-tracker/notifications.png", alt: "Aligner Tracker notification settings", caption: "Notifications" },
  { src: "/projects/aligner-tracker/menu.png", alt: "Aligner Tracker app menu", caption: "App menu" },
  { src: "/projects/aligner-tracker/retainer-mode.png", alt: "Aligner Tracker retainer mode", caption: "Retainer mode" },
  { src: "/projects/aligner-tracker/treatment-plan.png", alt: "Aligner Tracker treatment plan screen", caption: "Treatment plan" },
];

const features = [
  ["Wear tracking", "Record when aligners go in or come out and see wear time at a glance."],
  ["Tray and treatment history", "Manage tray changes and keep a record of treatment progress."],
  ["Event corrections", "Fix missed or incorrect in/out events without losing treatment history."],
  ["Statistics", "Review wear time and progress using data stored on the device."],
  ["Local reminders", "Schedule wear and tray-change reminders without relying on a server."],
  ["Retainer mode", "Track wear after active aligner treatment."],
  ["Personalization", "Choose from six free color themes."],
];

const Section = ({ title, children }) => (
  <section className="custom-bg page-card rounded-xl p-6 sm:p-8 space-y-4">
    <h2 className="font-semibold text-xl md:text-2xl text-accent">{title}</h2>
    <div className="font-light text-sm md:text-base space-y-4">{children}</div>
  </section>
);

const ScreenshotPair = ({ items }) => (
  <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-4 sm:gap-6 max-w-[520px] mx-auto">
    {items.map(({ src, alt, caption }) => (
      <figure key={src} className="w-full max-w-[240px] mx-auto space-y-2">
        <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`Enlarge ${caption} screenshot (opens in a new tab)`} className="block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          <Image src={src} alt={alt} width={750} height={1631} sizes="(min-width: 560px) 240px, (min-width: 360px) 45vw, 80vw" className="w-full h-auto rounded-xl border border-accent/30" />
        </a>
        <figcaption className="on-graph w-fit mx-auto text-center text-sm text-foreground/80">{caption}</figcaption>
      </figure>
    ))}
  </div>
);

export default function AlignerTrackerDetails() {
  return (
    <article className="home-container !max-w-4xl pt-10 pb-10 space-y-6 md:space-y-8">
      <header className="home-hero-copy items-center text-center !gap-3">
        <h1 className="font-bold text-4xl xs:text-5xl sm:text-6xl">{project.name}</h1>
        <p>{project.tagline}</p>
        <p className="on-graph text-sm text-foreground/80">{project.status} | {project.date}</p>
        <p className="on-graph text-sm text-foreground/80">{project.stack.join(", ")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button as="a" href={demoUrl} target="_blank" rel="noopener noreferrer">Live demo</Button>
          <Button href={sourceUrl} target="_blank" rel="noopener noreferrer">View source on GitHub</Button>
        </div>
      </header>

      <Section title="Why I built it">
        <p>
          I wear orthodontic aligners and wanted an app that made tracking them as easy as possible.
          I built Aligner Tracker for myself, then decided to make it available to anyone who could benefit from it.
        </p>
        <p>
          My goal is simple: build a high-quality app that does the things I actually need, does them well,
          and stays out of the way. This is a personal project first, not a business I am trying to build.
        </p>
      </Section>

      <ScreenshotPair items={screenshots.slice(0, 2)} />

      <Section title="What it does">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          {features.map(([name, description]) => (
            <div key={name}>
              <dt className="font-semibold">{name}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <ScreenshotPair items={screenshots.slice(2, 4)} />

      <Section title="Designed for everyday use">
        <p>
          The app keeps everyday tracking simple while supporting changes to treatment plans and the transition to retainers.
          Local reminders and customizable themes help it fit into a daily routine without adding unnecessary complexity.
        </p>
      </Section>

      <ScreenshotPair items={[screenshots[5], screenshots[4]]} />

      <Section title="Local-first architecture">
        <p>
          Wear tracking is something I need to be able to do anywhere, even without an internet connection.
          Treatment plans, tray history, and in/out events are stored in SQLite on the device.
          The core app does not require an account or a network connection.
        </p>
        <p>
          Wear time is derived from persisted timestamps rather than a continuously running background timer.
          That keeps the tracking model simple and lets elapsed time be recalculated when the app is reopened.
          The interface uses React Native, TypeScript, Expo Router, and Expo UI&apos;s SwiftUI components on iOS.
        </p>
      </Section>

      <Section title="Performance and quality">
        <p>
          Logging an in/out event should be quick and reliable. I prioritize responsive interactions,
          dependable local data, and a focused interface over adding features for their own sake.
        </p>
        <p>
          The project defines performance budgets for startup, tracking, tray changes, and statistics.
          The initial targets include a cold startup under 1.5 seconds and an in/out update under 100 ms
          on the reference device. These are design targets, not published benchmark results.
          Release verification on physical devices is still in progress.
        </p>
      </Section>

      <Section title="AI-assisted engineering">
        <p>
          I use AI coding agents to help implement, test, and refine the app.
          I focus on defining the product requirements, architecture, and performance expectations,
          then iterating on the implementation to deliver a useful everyday experience.
        </p>
      </Section>

      <section className="custom-bg page-card rounded-xl p-6 sm:p-8 space-y-4 text-center">
        <h2 className="font-semibold text-xl md:text-2xl text-accent">Availability</h2>
        <p className="font-light text-sm md:text-base">
          The initial iPhone release is being prepared for the Apple App Store.
          Version 1.0 is planned as a free, local-only app, including all six themes.
          An Android release on Google Play is planned to follow.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button as="a" href={demoUrl} target="_blank" rel="noopener noreferrer">Live demo</Button>
          <Button href={sourceUrl} target="_blank" rel="noopener noreferrer">View source on GitHub</Button>
        </div>
        <p className="text-xs text-foreground/80">
          Aligner Tracker is a personal tracking tool, not a substitute for professional orthodontic advice.
        </p>
      </section>

      <p className="text-center">
        <Link href="/projects" className="on-graph text-accent hover:underline">All projects</Link>
      </p>
    </article>
  );
}
