import { CONTACT_EMAIL } from "@/lib/shared";
export const metadata = { title: "Terms" };
export default function Terms() {
  return (
    <section className="v"><div className="w prose">
      <h1>Terms of use</h1>
      <p className="note">Last updated 12 December 2026</p>
      <h2>What Stayroo is</h2>
      <p>Stayroo is a marketplace that connects people who have a place to stay (hosts) with people looking for one (guests). Stayroo is not a party to the stay itself. Each stay is an agreement between the host and the guest.</p>
      <h2>Hosts</h2>
      <p>Hosts must have the right to rent out the place they list, follow local laws, strata rules and council rules, and describe the place honestly. Stayroo charges hosts a 9% commission on each confirmed booking. Founding hosts who list before the offer closes pay 7% for their first 6 months.</p>
      <h2>Guests</h2>
      <p>Guests pay no booking fee. Sending a booking request does not charge you. A booking is confirmed only when the host accepts it. Credits (first-stay and referral) are promotional, have no cash value, and may change or end at any time.</p>
      <h2>Partner stays</h2>
      <p>Stayroo also shows hotels, motels and holiday homes from booking partners such as Booking.com, Agoda, Expedia, Vrbo and Trip.com. These are clearly marked. You book, pay and get support on the partner&apos;s own website under the partner&apos;s terms, and Stayroo is not a party to those bookings. Stayroo may earn a commission from the partner when you book, at no extra cost to you.</p>
      <h2>Content and conduct</h2>
      <p>Don&apos;t post anything false, unlawful or that you don&apos;t own the rights to. We may remove listings or accounts that break these terms.</p>
      <h2>Liability</h2>
      <p>To the extent the law allows, Stayroo is not liable for the condition of a listing, the conduct of hosts or guests, or losses arising from a stay. Nothing in these terms excludes rights you have under the Australian Consumer Law.</p>
      <h2>Contact</h2>
      <p>Questions about these terms: email <a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>.</p>
    </div></section>
  );
}
