import Editor from "@/components/Editor";
import Intro from "@/components/Intro";
import Shirt from "@/components/Shirt";

const Logo = () => <a href="#home" className="flex items-center gap-2 text-xl font-extrabold"><Shirt className="h-7 w-7 text-kit" />KitSwap</a>;

export default function Home() {
  return (
    <>
      <Intro />
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-4">
          <Logo />
          <div className="flex gap-5 text-sm text-muted">{[["Home", "home"], ["AI Editor", "editor"], ["About", "about"]].map(([t, h]) => <a key={h} href={`#${h}`} className="py-2 hover:text-white">{t}</a>)}</div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5">
        <section id="home" className="grid scroll-mt-20 items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">Give Your Player a New Kit.</h1>
            <p className="my-6 max-w-lg text-lg text-muted">Transform any football player’s jersey using AI. Upload your player photo and jersey reference, then let KitSwap do the magic.</p>
            <a href="#editor" className="btn primary w-full sm:w-auto">START SWAPPING</a>
          </div>
          <div aria-label="Player photo plus jersey reference gives the new look" className="flex items-center justify-center gap-3 rounded-3xl bg-panel p-6 text-center text-sm">
            <figure><svg viewBox="0 0 64 80" className="h-24 w-16 text-muted" fill="currentColor" aria-hidden><circle cx="32" cy="16" r="12" /><path d="M10 78V46c0-22 44-22 44 0v32Z" /></svg><figcaption>Player</figcaption></figure>
            <b className="text-2xl">+</b>
            <figure><div className="flex h-24 items-center"><Shirt className="h-16 w-16 text-kit" /></div><figcaption>Kit</figcaption></figure>
            <b className="text-2xl">=</b>
            <figure><div className="relative h-24 w-16"><svg viewBox="0 0 64 80" className="h-24 w-16 text-muted" fill="currentColor" aria-hidden><circle cx="32" cy="16" r="12" /></svg><Shirt className="absolute bottom-0 left-0 h-16 w-16 text-kit" /></div><figcaption>New look</figcaption></figure>
          </div>
        </section>
        <Editor />
        <section id="about" className="scroll-mt-20 py-16">
          <h2 className="mb-4 text-3xl font-extrabold">About</h2>
          <p className="max-w-2xl text-muted">KitSwap is an AI football jersey editor by Mikyle. Your images are sent to Google’s Gemini API for editing and are not stored by this app. AI results can differ from the reference, especially small logos and lettering.</p>
        </section>
      </main>
      <footer className="border-t border-white/10 px-5 py-10 text-center text-muted">
        <p className="text-xl font-extrabold text-white">KitSwap</p>
        <p>AI FOOTBALL JERSEY EDITOR</p><p className="mt-3">Your Player. Your Kit. Your Style.</p><p>by Mikyle</p>
        <p className="mt-3 text-sm">© 2026 KitSwap. All rights reserved.</p>
      </footer>
    </>
  );
}
