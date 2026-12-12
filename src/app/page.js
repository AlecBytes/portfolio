import Image from "next/image";
import bg from "../../public/background/home-background.png"
import RenderModel from "@/components/RenderModel";
import Navigation from "@/components/navigation";
import { pageMetadata } from "./metadata";

import { Wizard } from "@/components/models";
export const metadata = pageMetadata({
  description:
    "Portfolio of Alec Patterson, a software developer working with C#, .NET, Angular, SQL Server, and AI-assisted software engineering.",
  path: "/",
});

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between relative">
      <Image 
        priority 
        sizes="100vw" 
        src={bg} 
        alt="background-image" 
        fill 
        className="-z-50 w-full h-full object-cover object-center opacity-50"
      />
    
    <div className="w-full h-screen">
      {/* navigation and 3D model */}
      <Navigation />
      <RenderModel>
        <Wizard />
      </RenderModel>
    </div>

    </main>
  );
}
