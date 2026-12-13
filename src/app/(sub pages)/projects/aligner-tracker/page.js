import Image from "next/image";
import bg from "../../../../../public/background/projects-background.png";
import AlignerTrackerDetails from "@/components/projects/AlignerTrackerDetails";
import { pageMetadata } from "../../../metadata";

export const metadata = pageMetadata({
  title: "Aligner Tracker",
  description:
    "Why Alec Patterson built Aligner Tracker, a focused, local-first iPhone app for orthodontic aligner wear, with React Native, Expo, TypeScript, and SQLite.",
  path: "/projects/aligner-tracker",
});

export default function AlignerTracker() {
  return (
    <>
      <Image
        src={bg}
        priority
        sizes="100vw"
        alt=""
        className="-z-50 fixed top-0 left-0 w-full h-full object-cover object-center opacity-50"
      />
      <AlignerTrackerDetails />
    </>
  );
}
