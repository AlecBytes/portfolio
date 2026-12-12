import Image from "next/image";
import { HatModel } from "@/components/models";
import bg from "../../../../public/background/about-background.png"
import PageHero from "@/components/PageHero";
import AboutDetails from "@/components/about";
import { pageMetadata } from "../../metadata";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Alec Patterson is a software developer with a background in data migration, team leadership, and enterprise software implementation.",
  path: "/about",
});

export default function About() {
  return (
    <>
      <Image 
        src={bg} 
        priority 
        sizes="100vw"
        alt="background-image"
        className="-z-50 fixed top-0 left-0 w-full h-full object-cover object-center opacity-50"
      />
    
      <PageHero
        model={<HatModel />}
        title="Alec Patterson"
        subtitle="Meet the wizard behind this portfolio"
      />

      <AboutDetails />
    </>
  );
}
