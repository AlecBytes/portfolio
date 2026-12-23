import OfficeProvider from "@/components/office/OfficeProvider";

// Home and /office share one live office. The overlay slot shows /office above Home when
// a visitor expands the hero. Leaving this route group removes both.
export default function HomeLayout({ children, overlay }) {
  return (
    <OfficeProvider>
      {/* Selects the purple-and-green palette in globals.css. */}
      <div className="graph-theme">
        {children}
        {overlay}
      </div>
    </OfficeProvider>
  );
}
