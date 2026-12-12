import { TYPES, num, photoUrl, type Listing } from "@/lib/shared";

// Illustrated cover for listings without photos.
export function Cover({ l }: { l: Pick<Listing, "hue" | "type"> }) {
  const h = Math.abs(Math.round(num(l.hue))) % 360, k = Math.max(0, (TYPES as readonly string[]).indexOf(l.type)) % 4, c = `hsl(${h},55%,72%)`;
  const b = [
    <><path d="M110 150 L200 85 L290 150 V235 H110Z" fill="#fff" /><path d="M96 152 L200 76 L304 152" stroke="#21302e" strokeWidth="10" fill="none" /><rect x="185" y="180" width="30" height="55" fill="#21302e" /><rect x="132" y="170" width="34" height="28" fill={c} /><rect x="234" y="170" width="34" height="28" fill={c} /></>,
    <><rect x="140" y="60" width="120" height="175" fill="#fff" /><g fill={c}><rect x="155" y="76" width="26" height="22" /><rect x="219" y="76" width="26" height="22" /><rect x="155" y="116" width="26" height="22" /><rect x="219" y="116" width="26" height="22" /><rect x="155" y="156" width="26" height="22" /><rect x="219" y="156" width="26" height="22" /></g><rect x="187" y="198" width="26" height="37" fill="#21302e" /></>,
    <><path d="M200 70 L290 235 H110Z" fill="#fff" /><path d="M200 62 L298 240 M200 62 L102 240" stroke="#21302e" strokeWidth="10" /><path d="M200 150 L228 235 H172Z" fill={c} /><rect x="190" y="110" width="20" height="20" fill="#21302e" /></>,
    <><rect x="120" y="140" width="160" height="95" fill="#fff" /><path d="M110 142 L200 104 L290 142Z" fill="#21302e" /><rect x="140" y="162" width="46" height="34" fill={c} /><rect x="226" y="172" width="30" height="63" fill={`hsl(${h},60%,45%)`} /></>,
  ][k];
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" fill={`hsl(${h},50%,84%)`} /><circle cx="320" cy="70" r="30" fill="#ffd56b" />
      <path d="M0 200 Q100 160 200 190 T400 180 V300 H0Z" fill={`hsl(${h},32%,66%)`} />{b}
      <rect y="235" width="400" height="65" fill={`hsl(${h},28%,48%)`} />
    </svg>
  );
}

export function Photo({ l, i = 0 }: { l: Pick<Listing, "hue" | "type" | "photos">; i?: number }) {
  const p = (l.photos || [])[i];
  // eslint-disable-next-line @next/next/no-img-element
  return p ? <img src={photoUrl(p)} alt="" loading="lazy" /> : <Cover l={l} />;
}
