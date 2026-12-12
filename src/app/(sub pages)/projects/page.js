import Image from "next/image";
import bg from "../../../../public/background/projects-background.png"
import ProjectList from "@/components/projects";
import { projectsData } from "../../data";
import { pageMetadata } from "../../metadata";
import RenderModel from "@/components/RenderModel";
import { Staff } from "@/components/models";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Projects by Alec Patterson, including ROMnomicon, a retro game library and SD card manager built with Angular, TypeScript, Rust, and Tauri.",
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

        <div className='flex items-center justify-center fixed top-16 lg:top-20 -translate-x-1/2 lg:translate-x-0 -z-10 left-1/2 lg:-left-24 h-screen'>
            <RenderModel>
            <Staff />
            </RenderModel>
        </div>
    </>
  );
}
