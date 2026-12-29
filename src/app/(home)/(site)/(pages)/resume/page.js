import PageTitle from "@/components/PageTitle";
import ResumeDetails from "@/components/resume";
import Button from "@/components/Button"
import { pageMetadata } from "@/app/metadata";

export const metadata = pageMetadata({
  title: "Resume",
  description:
    "Experience, skills, projects, and education of Alec Patterson, Programmer I at Johnson & Johnson Insurance.",
  path: "/resume",
});

export default function Resume() {
  return (
    <>
      <PageTitle title="Alec's Resume">
        <p className="text-xl lg:text-2xl font-medium">
          Experience, Skills, Education, and Projects
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1">
          {/* A plain link, because Link would download the PDF ahead of a click. */}
          <Button as="a" href="/resume.pdf" target="_blank" rel="noopener noreferrer">
            PDF resume
          </Button>
          {/* Remove this note once public/resume.pdf matches the page. */}
          <p className="on-graph text-sm text-foreground/80">
            The PDF is from November 2025. This page has my latest experience.
          </p>
        </div>
      </PageTitle>

      <ResumeDetails />
    </>
  );
}
