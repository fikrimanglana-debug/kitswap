"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Shirt from "./Shirt";

type Img = { blob: Blob; url: string };
const STAGES = ["Analyzing Player...", "Detecting Jersey...", "Applying New Kit...", "Adjusting Fabric & Lighting...", "Finalizing Image..."];
const TYPES = ["image/jpeg", "image/png", "image/webp"];

// Validates, then downsizes to 1600px so uploads stay under server limits
async function prepare(file: File): Promise<Blob> {
  if (!TYPES.includes(file.type)) throw new Error("Use a JPG, JPEG, PNG, or WEBP image.");
  if (file.size > 10 * 1024 * 1024) throw new Error("This file is over 10 MB. Choose a smaller image.");
  const bmp = await createImageBitmap(file).catch(() => { throw new Error("This image can’t be read. Try another file."); });
  if (Math.min(bmp.width, bmp.height) < 256) throw new Error("Image is too small. Use at least 256 × 256 px.");
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error("Could not process image."))), "image/jpeg", 0.9));
}

function Upload({ title, hint, img, onChange }: { title: string; hint: string; img: Img | null; onChange: (i: Img | null) => void }) {
  const [error, setError] = useState("");
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try { const blob = await prepare(file); onChange({ blob, url: URL.createObjectURL(blob) }); setError(""); }
    catch (err) { setError((err as Error).message); }
  }
  const input = <input type="file" accept={TYPES.join(",")} onChange={pick} className="sr-only" />;
  return (
    <div className="rounded-2xl bg-panel p-4">
      <h3 className="mb-3 text-lg font-bold">{title}</h3>
      {img ? (
        <>
          <img src={img.url} alt={title} className="h-72 w-full rounded-xl bg-navy object-contain" />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="btn primary focus-within:outline-2">Replace{input}</label>
            <button className="btn ghost" onClick={() => onChange(null)}>Remove</button>
          </div>
        </>
      ) : (
        <label className="flex h-[21.75rem] cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-kit/50 p-6 text-center hover:bg-kit/10 focus-within:border-white">
          <Shirt className="h-12 w-12 text-kit" />
          <span className="text-muted">{hint}</span>
          <span className="btn primary w-full max-w-60">Upload image</span>
          <span className="text-xs text-muted">JPG, PNG, or WEBP, up to 10 MB</span>
          {input}
        </label>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
    </div>
  );
}

export default function Editor() {
  const [player, setPlayer] = useState<Img | null>(null);
  const [jersey, setJersey] = useState<Img | null>(null);
  const [view, setView] = useState("front");
  const [result, setResult] = useState<Img | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [secs, setSecs] = useState(0);
  const [error, setError] = useState("");
  const [configured, setConfigured] = useState(true);
  const [pos, setPos] = useState(50);

  useEffect(() => { fetch("/api/swap").then(r => r.json()).then(d => setConfigured(d.configured)).catch(() => {}); }, []);
  useEffect(() => {
    if (!busy) return;
    setSecs(0);
    const t = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  const change = (set: (i: Img | null) => void) => (i: Img | null) => { set(i); setResult(null); setShowResult(false); setError(""); };

  async function generate() {
    if (!player || !jersey || busy) return;
    setBusy(true); setError("");
    const body = new FormData();
    body.append("player", player.blob, "player.jpg");
    body.append("jersey", jersey.blob, "jersey.jpg");
    body.append("view", view);
    try {
      const res = await fetch("/api/swap", { method: "POST", body });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || `Generation failed (${res.status}). Try again.`);
      const blob = await res.blob();
      setResult({ blob, url: URL.createObjectURL(blob) }); setShowResult(true);
    } catch (e) {
      setError(e instanceof TypeError ? "Connection lost. Check your internet and try again." : (e as Error).message);
    } finally { setBusy(false); }
  }

  async function download(type: "png" | "jpeg") {
    if (!result) return;
    const bmp = await createImageBitmap(result.blob);
    const c = document.createElement("canvas");
    c.width = bmp.width; c.height = bmp.height;
    c.getContext("2d")!.drawImage(bmp, 0, 0);
    c.toBlob(b => {
      if (!b) return setError("Download failed. Try the other format.");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = `kitswap.${type === "png" ? "png" : "jpg"}`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, `image/${type}`, 0.95);
  }

  return (
    <section id="editor" className="scroll-mt-20 py-16">
      <h2 className="mb-6 text-3xl font-extrabold">AI Editor</h2>
      {!configured && <p className="mb-5 rounded-xl border border-amber-400 p-4 text-amber-200">Integration placeholder: AI generation is not active. Add GEMINI_API_KEY to .env.local and restart the server.</p>}
      {error && (
        <div role="alert" className="mb-5 flex flex-col gap-3 rounded-xl bg-red-950 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p><button className="btn ghost" onClick={generate}>Retry</button>
        </div>
      )}
      {showResult && result && player ? (
        <div className="mx-auto max-w-3xl">
          <div className="relative overflow-hidden rounded-2xl bg-panel">
            <img src={result.url} alt="After: new jersey" className="w-full" />
            <img src={player.url} alt="Before: original photo" className="absolute inset-0 h-full w-full bg-panel object-contain" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
            <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${pos}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-sm text-muted"><span>Before</span><span>After</span></div>
          <input aria-label="Compare before and after" type="range" min={0} max={100} value={pos} onChange={e => setPos(+e.target.value)} className="w-full accent-kit" />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button className="btn primary" onClick={() => download("png")}>Download HD (PNG)</button>
            <button className="btn primary" onClick={() => download("jpeg")}>Download HD (JPEG)</button>
            <button className="btn ghost" onClick={generate}>Generate Again</button>
            <button className="btn ghost" onClick={() => setShowResult(false)}>Edit Again</button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            <Upload title="1. Player photo" hint="Start with a clear photo of an adult player." img={player} onChange={change(setPlayer)} />
            <Upload title="2. Jersey reference" hint="Add the kit you want the player to wear." img={jersey} onChange={change(setJersey)} />
          </div>
          <fieldset className="my-5 flex flex-wrap items-center gap-5"><legend className="sr-only">Jersey reference view</legend>
            <span className="text-muted">Reference shows the:</span>
            {["front", "back"].map(v => <label key={v} className="flex min-h-11 items-center gap-2 capitalize"><input type="radio" checked={view === v} onChange={() => setView(v)} className="accent-kit" />{v}</label>)}
          </fieldset>
          <button className="btn primary w-full text-lg md:py-4" disabled={!player || !jersey || busy} onClick={generate}>GENERATE JERSEY SWAP</button>
          <p className="mt-3 text-center text-sm text-muted">Use only photos you have permission to edit. Don’t present results as real photos.</p>
          {result && <button className="btn ghost mt-3 w-full" onClick={() => setShowResult(true)}>View last result</button>}
        </>
      )}
      {busy && (
        <div role="status" className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-navy/95 p-6 text-center">
          <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.6 }}><Shirt className="h-24 w-24 text-kit drop-shadow-[0_0_40px_#2878F0]" /></motion.div>
          <p className="text-2xl font-extrabold">KitSwap</p>
          <motion.p key={Math.min(4, Math.floor(secs / 5))} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{STAGES[Math.min(4, Math.floor(secs / 5))]}</motion.p>
          <div className="h-2 w-full max-w-sm overflow-hidden rounded-full bg-panel"><motion.div className="h-full w-1/3 rounded-full bg-kit shadow-[0_0_20px_#2878F0]" animate={{ x: ["-100%", "300%"] }} transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }} /></div>
          <p className="text-sm text-muted">{secs} seconds elapsed</p>
        </div>
      )}
    </section>
  );
}
