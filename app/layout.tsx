import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
const font = Plus_Jakarta_Sans({ subsets: ["latin"] });
export const metadata: Metadata = { title: "KitSwap — AI Football Jersey Editor", description: "Your Player. Your Kit. Your Style." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={font.className}>{children}</body></html>;
}
