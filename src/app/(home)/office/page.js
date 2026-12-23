import Image from "next/image";
import bg from "../../../../public/background/home-background.png"
import HomeBtn from "@/components/HomeBtn";
import OfficeExperience from "@/components/office/OfficeExperience";
import { pageMetadata } from "../../metadata";

export const metadata = pageMetadata({
  title: "Home Office",
  description:
    "Explore Alec Patterson's desk, projects and rainy pond view in an interactive 3D home office.",
  path: "/office",
});

export default function Office() {
  return (
    <main className="relative h-dvh overflow-hidden">
      <Image
        preload
        sizes="100vw"
        src={bg}
        alt=""
        className="-z-50 fixed top-0 left-0 w-full h-full object-cover object-center opacity-50"
      />

      <HomeBtn />
      <OfficeExperience />
    </main>
  );
}
