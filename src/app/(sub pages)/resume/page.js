import Image from "next/image";
import bg from "../../../../public/background/about-background.png"
import PageHero from "@/components/PageHero";
import { BookModel } from "@/components/models";
import ResumeDetails from "@/components/resume";
import Button from "@/components/Button"
import { pageMetadata } from "../../metadata";

export const metadata = pageMetadata({
  title: "Resume",
  description:
    "Experience, skills, projects, and education of Alec Patterson, Programmer I at Johnson & Johnson Insurance.",
  path: "/resume",
});

export default function Resume() {
  return (
    <>
      <Image 
        src={bg} 
        priority
        sizes="100vw"
        alt="background-image"
        className="-z-50 fixed top-0 left-0 w-full h-full object-cover object-center opacity-50"/>

      <PageHero
        model={<BookModel />}
        title="Alec's Resume"
        subtitle="Experience, Skills, Education, and Projects"
      >
        <Button
          href="/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="relative mt-4"
        >
          PDF resume
        </Button>
        {/* Remove this note once public/resume.pdf matches the page. */}
        <p className="relative mt-2 text-sm text-foreground/80">
          The PDF is from November 2025. This page has my latest experience.
        </p>
      </PageHero>

      <ResumeDetails />

      <Button
        href="/contact"
      >Contact Me</Button>
    </>
  );
}
