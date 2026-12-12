import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Outfit } from "next/font/google";
import { AuthProvider } from "@/components/Auth";
import { Nav } from "@/components/Nav";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-outfit" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Stayroo · Stays from local hosts", template: "%s · Stayroo" },
  description: "Book homes, cabins, granny flats and rooms from local hosts. Hosts keep 91% and guests pay no booking fee.",
  openGraph: { siteName: "Stayroo", type: "website", locale: "en_AU" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${inter.variable} ${outfit.variable}`}>
      <body>
        <AuthProvider>
          <Nav />
          <main>{children}</main>
          <footer><div className="w">
            <span><b>Stayroo</b> · Stays from local hosts. Hosts keep 91%, guests pay no booking fee. Founding hosts pay 7% for their first 6 months.</span>
            <span><Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · Online payment is coming soon. Sending a booking request is free.</span>
          </div></footer>
        </AuthProvider>
      </body>
    </html>
  );
}
