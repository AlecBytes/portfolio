import MinPokeDetails from "@/components/projects/MinPokeDetails";
import { pageMetadata } from "@/app/metadata";

export const metadata = pageMetadata({
  title: "MinPoke",
  description:
    "Why Alec Patterson built MinPoke, an offline Pokémon reference for retro handhelds, running as a standalone Game Boy Advance ROM with C++ and Butano.",
  path: "/projects/minpoke",
});

export default function MinPoke() {
  return (
    <>
      <MinPokeDetails />
    </>
  );
}
