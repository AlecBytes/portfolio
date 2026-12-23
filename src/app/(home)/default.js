import HomeContent from "@/components/home";
import SiteShell from "@/components/home/SiteShell";

// Next.js intercepts client navigation to /office from any page, not only Home. This keeps
// Home under the overlay in that case instead of a 404.
export default function HomeUnderOverlay() {
  return (
    <SiteShell>
      <HomeContent />
    </SiteShell>
  );
}
