import AlignerTrackerDetails from "@/components/projects/AlignerTrackerDetails";
import { pageMetadata } from "@/app/metadata";

export const metadata = pageMetadata({
  title: "Aligner Tracker",
  description:
    "Why Alec Patterson built Aligner Tracker, a focused, local-first iPhone app for orthodontic aligner wear, with React Native, Expo, TypeScript, and SQLite.",
  path: "/projects/aligner-tracker",
});

export default function AlignerTracker() {
  return (
    <>
      <AlignerTrackerDetails />
    </>
  );
}
