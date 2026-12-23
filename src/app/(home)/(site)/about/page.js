import AboutDetails from "@/components/about";
import AboutHero from "@/components/about/AboutHero";
import Backdrop from "@/components/home/backdrop";
import { pageMetadata } from "../../../metadata";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Alec Patterson is a software developer with a background in data migration, team leadership, and enterprise software implementation.",
  path: "/about",
});

export default function About() {
  return (
    <>
      <Backdrop isFull />
      <AboutHero />
      <AboutDetails />
    </>
  );
}
