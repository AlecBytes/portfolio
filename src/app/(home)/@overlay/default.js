// Direct visits and refreshes have no overlay. The other pages re-export this, because Next.js
// would otherwise keep showing the last overlay after client navigation.
export default function NoOverlay() {
  return null;
}
