"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Shirt from "./Shirt";

export default function Intro() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    let seen = false;
    try { seen = !!sessionStorage.getItem("kitswap-intro"); } catch {}
    const t = setTimeout(() => {
      setShow(false);
      try { sessionStorage.setItem("kitswap-intro", "1"); } catch {}
    }, seen ? 0 : 3200);
    return () => clearTimeout(t);
  }, []);
  const up = (delay: number) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay } });
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-navy text-center">
          <motion.div initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: "spring" }}>
            <Shirt className="h-24 w-24 text-kit drop-shadow-[0_0_30px_#2878F0]" />
          </motion.div>
          <motion.p {...up(0.9)} className="text-5xl font-extrabold">KitSwap</motion.p>
          <motion.p {...up(1.5)} className="text-muted">Your Player. Your Kit. Your Style.</motion.p>
          <motion.p {...up(2)} className="text-sm text-kit">by Mikyle</motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
