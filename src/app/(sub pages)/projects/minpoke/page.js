import Image from "next/image";
import bg from "../../../../../public/background/projects-background.png";
import MinPokeDetails from "@/components/projects/MinPokeDetails";
import { pageMetadata } from "../../../metadata";

export const metadata = pageMetadata({
  title: "MinPoke",
  description:
    "Why Alec Patterson built MinPoke, an offline Pokémon reference for retro handhelds, running as a standalone Game Boy Advance ROM with C++ and Butano.",
  path: "/projects/minpoke",
});

export default function MinPoke() {
  return (
    <>
      <Image
        src={bg}
        priority
        sizes="100vw"
        alt=""
        className="-z-50 fixed top-0 left-0 w-full h-full object-cover object-center opacity-50"
      />
      <MinPokeDetails />
    </>
  );
}
