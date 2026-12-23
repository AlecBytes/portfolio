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
    <main className="office-backdrop relative h-dvh overflow-hidden">
      <HomeBtn />
      <OfficeExperience />
    </main>
  );
}
