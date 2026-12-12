import { CONTACT_EMAIL } from "@/lib/shared";
export const metadata = { title: "Privacy" };
export default function Privacy() {
  return (
    <section className="v"><div className="w prose">
      <h1>Privacy policy</h1>
      <p className="note">Last updated 12 December 2026</p>
      <h2>What we collect</h2>
      <p>Your email address (to sign you in; if you use Google sign-in, Google shares your name and email with us), the first name you give us, the listings you publish, the booking requests and messages you send, and the stays you save.</p>
      <h2>Who sees it</h2>
      <p>Your first name is shown to hosts or guests you deal with. Hosts see your booking request and message. Your email address is not shown to other members. Listings are public.</p>
      <h2>Where it&apos;s stored</h2>
      <p>Data is stored with our database and hosting providers (Supabase and Vercel). We don&apos;t sell your data.</p>
      <h2>Partner stays</h2>
      <p>The partner stays map and links are run by Stay22 and our booking partners. When you use them, those companies receive your search (place, dates, guests) and may set their own cookies to track bookings, under their own privacy policies. We don&apos;t send them your Stayroo account details.</p>
      <h2>Your choices</h2>
      <p>You can edit or delete your listings at any time. To delete your account and data, email <a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a> and we&apos;ll do it within 30 days.</p>
      <h2>Contact</h2>
      <p>Privacy questions or complaints: <a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>.</p>
    </div></section>
  );
}
