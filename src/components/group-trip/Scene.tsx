/** Drawn stand-in for places we don't have a photo of yet. Picks a look from the area's tags. */
export default function Scene({ tags }: { tags: string[] }) {
  const has = (t: string) => tags.includes(t);
  const kind = has("mountain") ? "peaks" : has("desert") ? "desert" : has("links") ? "links" : has("beach") ? "beach" : "park";
  const sky = { peaks: "#bfe0ee", desert: "#ffd98a", links: "#cfe3ea", beach: "#aee3f0", park: "#d3ecd2" }[kind];
  return (
    <svg viewBox="0 0 400 275" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <rect width="400" height="275" fill={sky} />
      <circle cx={kind === "links" ? 300 : 318} cy={kind === "links" ? 84 : 66} r="26" fill={kind === "links" ? "#fff4cf" : "#ffcf33"} />
      {kind === "peaks" && <><path d="M-10 170 70 62 128 132 190 40 268 142 320 88 410 172V275H-10Z" fill="#5f8fa5" /><path d="m70 62 24 29-14 8-12-9-17-3ZM190 40l27 35-17 8-13-11-19 2ZM320 88l24 23-15 6-11-7-13 1Z" fill="#fff" /></>}
      {kind === "desert" && <><path d="M-10 160h60l18-46h64l20 46h70l14-30h70l16 30h90v115H-10Z" fill="#d9774a" /><path d="M322 214v-52m0 26h-13v-15m13 22h14v-20" fill="none" stroke="#1c5a2e" strokeWidth="9" strokeLinecap="round" /></>}
      {(kind === "links" || kind === "beach") && <><rect y="118" width="400" height="60" fill={kind === "beach" ? "#2fa9c4" : "#4f8ea6"} /><path d="M20 136h60M130 148h84M270 134h70" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" /></>}
      {kind === "park" && <><path d="M-10 150q90-46 190-14t230-18v157H-10Z" fill="#8cc58a" />{[34, 78, 262, 304, 352].map((x, i) => <g key={x}><rect x={x - 3} y={128 + (i % 2) * 8} width="6" height="30" fill="#5b4630" /><circle cx={x} cy={118 + (i % 2) * 8} r={i % 2 ? 19 : 24} fill="#2d7a42" /></g>)}</>}
      <path d={kind === "links" ? "M-10 172q50-30 104-8t96-4 92 6 128-14v123H-10Z" : "M-10 182q110-40 220-10t200-12v115H-10Z"} fill="#4da862" />
      {kind === "beach" && <><path d="M-10 172q70 16 150 6-60 24-150 26Z" fill="#f3dfae" /><path d="M62 190q6-46 24-74" fill="none" stroke="#7a5a35" strokeWidth="7" strokeLinecap="round" /><path d="M86 116q-28-20-50 2 26-8 50-2Zm0 0q-10-32-38-32 26 10 38 32Zm0 0q8-32 38-28-26 8-38 28Zm0 0q30-14 48 12-24-14-48-12Z" fill="#1c5a2e" /></>}
      <path d="M-10 214q120-34 230-8t190-10v79H-10Z" fill="#2d7a42" />
      <ellipse cx="236" cy="196" rx="74" ry="13" fill="#7fcf86" />
      <path d="M150 206q22-10 40 0-18 10-40 0Z" fill="#f3dfae" />
      <path d="M240 196v-74" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="m242 122 34 11-34 12Z" fill="#e5483a" />
    </svg>
  );
}
