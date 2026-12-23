import HomeContent from "@/components/home";
import { pageMetadata } from "../../metadata";

export const metadata = pageMetadata({
  description:
    "Portfolio of Alec Patterson, a software developer working with C#, .NET, Angular, SQL Server, and AI-assisted software engineering.",
  path: "/",
});

export default function Home() {
  return <HomeContent />;
}
