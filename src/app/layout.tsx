import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Outfit } from "next/font/google";
import { AuthProvider } from "@/components/Auth";
import { Nav } from "@/components/Nav";
import { CONTACT_EMAIL } from "@/lib/shared";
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
            <div className="fg2">
              <div><b>Stayroo</b><p>Stays from local hosts across Australia. Hosts keep 91% and guests pay no booking fee.</p></div>
              <div><h4>Guests</h4><ul>
                <li><Link href="/">Find a stay</Link></li><li><Link href="/trips">Your trips</Link></li>
                <li><Link href="/saved">Saved stays</Link></li><li><Link href="/rewards">Rewards</Link></li>
              </ul></div>
              <div><h4>Hosts</h4><ul>
                <li><Link href="/host">List your place</Link></li><li><Link href="/hosting">Hosting</Link></li>
                <li><Link href="/help#hosting">Fees for hosts</Link></li>
              </ul></div>
              <div><h4>Support</h4><ul>
                <li><Link href="/help">Help and FAQ</Link></li><li><a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></li>
                <li><Link href="/terms">Terms</Link></li><li><Link href="/privacy">Privacy</Link></li>
              </ul></div>
            </div>
            <div className="fine">
              <span>© {new Date().getFullYear()} Stayroo · Made in Australia</span>
              <span>Partner stays are booked on the partner&apos;s website. Stayroo may earn a commission from those bookings.</span>
            </div>
          </div></footer>
        </AuthProvider>
      </body>
    </html>
  );
}
