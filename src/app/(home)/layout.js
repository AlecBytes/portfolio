import BackdropProvider from "@/components/home/backdrop/BackdropProvider";
import OfficeProvider from "@/components/office/OfficeProvider";

// Home, About and /office share one live office and one graph. The overlay slot shows /office
// above Home when a visitor expands the hero. Leaving this route group removes both.
export default function HomeLayout({ children, overlay }) {
  return (
    <OfficeProvider>
      {/* Selects the purple-and-green palette in globals.css. */}
      <div className="graph-theme">
        <BackdropProvider>
          {children}
          {overlay}
        </BackdropProvider>
      </div>
    </OfficeProvider>
  );
}
