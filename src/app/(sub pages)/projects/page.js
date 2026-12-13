import Image from "next/image";
import bg from "../../../../public/background/projects-background.png"
import ProjectList from "@/components/projects";
import ProjectStaff from "@/components/projects/ProjectStaff";
import { projectsData } from "../../data";
import { pageMetadata } from "../../metadata";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Projects by Alec Patterson, including ROMnomicon, a retro game library and SD card manager, and Aligner Tracker, a local-first iPhone app for orthodontic aligner wear.",
  path: "/projects",
});

export default function Projects() {
  return (
    <>
      <Image 
        src={bg} 
        priority sizes="100vw"
        alt="background-image" 
        className="-z-50 fixed top-0 left-0 w-full h-full object-cover object-center opacity-50"/>
    
        <ProjectList projects={projectsData} />

        <ProjectStaff />
    </>
  );
}
