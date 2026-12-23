import AboutDetails from "@/components/about";
import PageTitle from "@/components/PageTitle";
import { pageMetadata } from "@/app/metadata";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Alec Patterson is a software developer with a background in data migration, team leadership, and enterprise software implementation.",
  path: "/about",
});

export default function About() {
  return (
    <>
      <PageTitle title="Alec Patterson" />
      <AboutDetails />
    </>
  );
}
