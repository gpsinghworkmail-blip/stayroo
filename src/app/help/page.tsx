import { CONTACT_EMAIL, FEE, FIRST_CREDIT, FOUNDING_CLOSE, FOUNDING_FEE, REF_CREDIT, fmtTs } from "@/lib/shared";

export const metadata = { title: "Help and FAQ", description: "How booking, partner stays, credits and hosting work on Stayroo." };

const pct = (n: number) => Math.round(n * 100) + "%";

export default function Help() {
  const mail = <a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>;
  return (
    <section className="v"><div className="w prose faq">
      <h1>Help and FAQ</h1>
      <p>Can&apos;t find your answer? Email {mail} and a real person will reply.</p>

      <h2 id="guests">Booking a stay</h2>
      <details open><summary>How do I book a stay from a local host?</summary>
        <p>Open the stay, pick your dates and guests, and send a request. It&apos;s free and nothing is charged on Stayroo. The host accepts or declines, and you can follow it in Trips.</p></details>
      <details><summary>Is there a booking fee?</summary>
        <p>No. Guests pay no Stayroo booking fee on stays from local hosts. You see the nightly rate and the host&apos;s cleaning fee, and that&apos;s the total.</p></details>
      <details><summary>What are partner stays?</summary>
        <p>Hotels, motels and holiday homes from booking partners such as Booking.com, Agoda, Expedia and Vrbo. They are always labelled with the partner&apos;s name. You book, pay and get support on the partner&apos;s website under their rules and cancellation policy. Stayroo may earn a commission from the partner, at no extra cost to you.</p></details>
      <details><summary>I booked a partner stay. Who do I contact?</summary>
        <p>The partner you booked with. Your confirmation email from them has the booking number and their support details. Stayroo can&apos;t see or change partner bookings.</p></details>
      <details><summary>Can I cancel a request?</summary>
        <p>Yes. Go to Trips and cancel it. If a first-stay credit was used on a request that is declined or cancelled, you get the credit back.</p></details>

      <h2 id="credits">Credits and rewards</h2>
      <details><summary>How does the ${FIRST_CREDIT} first-stay credit work?</summary>
        <p>New members get ${FIRST_CREDIT} off their first booking request with a local host. It comes off automatically. Credits have no cash value.</p></details>
      <details><summary>How do invites work?</summary>
        <p>Share your link from Rewards. When a friend signs up and sends their first booking request or lists a place, you both get ${REF_CREDIT} in credit.</p></details>

      <h2 id="hosting">Hosting</h2>
      <details><summary>What does it cost to list?</summary>
        <p>Listing is free. Stayroo charges hosts {pct(FEE)} of each confirmed booking, so you keep {pct(1 - FEE)}. Founding hosts who list before {fmtTs(FOUNDING_CLOSE)} pay {pct(FOUNDING_FEE)} for their first 6 months.</p></details>
      <details><summary>Do I have to accept every request?</summary>
        <p>No. You choose which requests to accept. Accepting blocks those dates and declines any clashing requests.</p></details>
      <details><summary>What can I list?</summary>
        <p>Homes, apartments, cabins, granny flats, private rooms, motel rooms, farm stays and tiny houses that you have the right to rent out. Please follow local council and strata rules.</p></details>

      <h2 id="account">Your account</h2>
      <details><summary>How do I sign in?</summary>
        <p>Use Continue with Google, or enter your email and we&apos;ll send a sign-in link. There&apos;s no password to remember.</p></details>
      <details><summary>How do I delete my account?</summary>
        <p>Email {mail} from the address you sign in with and we&apos;ll delete your account and data within 30 days.</p></details>
    </div></section>
  );
}
