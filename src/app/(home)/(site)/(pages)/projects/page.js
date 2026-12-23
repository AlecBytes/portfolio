import ProjectList from "@/components/projects";
import PageTitle from "@/components/PageTitle";
import { projectsData } from "@/app/data";
import { pageMetadata } from "@/app/metadata";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Projects by Alec Patterson, including ROMnomicon, a retro game library and SD card manager, and Aligner Tracker, a local-first iPhone app for orthodontic aligner wear.",
  path: "/projects",
});

export default function Projects() {
  return (
    <>
      <PageTitle title="Projects" />
      <ProjectList projects={projectsData} />
    </>
  );
}
