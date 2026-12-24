export default function Shirt({ className = "h-6 w-6" }: { className?: string }) {
  return <svg viewBox="0 0 64 64" className={className} fill="currentColor" aria-hidden><path d="M22 6 4 16l7 16 7-3v29h28V29l7 3 7-16L42 6c-2 5-6 8-10 8S24 11 22 6Z" /></svg>;
}
