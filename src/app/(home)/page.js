import Image from "next/image";
import bg from "../../../public/background/home-background.png"
import HomeContent from "@/components/home";
import { pageMetadata } from "../metadata";

export const metadata = pageMetadata({
  description:
    "Portfolio of Alec Patterson, a software developer working with C#, .NET, Angular, SQL Server, and AI-assisted software engineering.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <Image
        preload
        sizes="100vw"
        src={bg}
        alt=""
        className="-z-50 fixed top-0 left-0 w-full h-full object-cover object-center opacity-50"
      />

      <HomeContent />
    </>
  );
}
