import Backdrop from "@/components/home/backdrop";

// Every page here shows the graph fixed to the window. It stays mounted between them.
export default function PagesLayout({ children }) {
  return (
    <>
      <Backdrop isFull />
      {children}
    </>
  );
}
