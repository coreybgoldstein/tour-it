// Turns our plain emails into Tour It ones. The words stay the same, so anyone
// whose mail app blocks styling reads exactly what we wrote. Tables and inline
// styles on purpose: that's what Gmail and Outlook understand.
import { CANONICAL_HOST } from "@/lib/seo";
import { HERO, photoUrl } from "./photos";

export type Look = {
  /** The big line at the top. Defaults to the subject. */ title?: string;
  /** Small line above it, like the trip's name. */ over?: string;
  /** A photo path, or null for a plain green banner. Leave it out for our usual one. */ photo?: string | null;
  /** Shown small at the bottom. */ why?: string;
};

const INK = "#0d2b1a", MUT = "#52695a", GREEN = "#2d7a42", FLAG = "#ffcf33";
const TEXT = "'Sofia Sans',-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif", BIG = "'Sofia Sans Extra Condensed','Arial Narrow',Impact,sans-serif";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const LINK = /^https?:\/\/\S+$/;
/** Our own photo resizer, so nobody downloads a 4 MB original. */
const sized = (path: string) => `${CANONICAL_HOST}/_next/image?url=${encodeURIComponent(path.startsWith("/") ? path : photoUrl(path))}&w=1200&q=75`;
const label = (u: string) => (u.includes("#key=") ? "Open my trip" : /\/plan\//.test(u) ? "Open your trip" : /\/t\//.test(u) ? "See the trip" : "Open it");

const p = (html: string, size = 17) => `<p style="margin:0 0 16px;font:400 ${size}px/1.55 ${TEXT};color:${INK}">${html}</p>`;
const button = (u: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 24px"><tr><td bgcolor="${FLAG}" style="border-radius:8px;border-bottom:5px solid #d9a400"><a href="${esc(u)}" style="display:inline-block;padding:14px 30px;font:800 25px/1 ${BIG};color:${INK};text-decoration:none">${label(u)}&nbsp;&rarr;</a></td></tr></table>`;
const box = (html: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px"><tr><td bgcolor="#eef5ea" style="border-radius:8px;padding:14px 16px;font:600 16px/1.5 ${TEXT};color:${INK};word-break:break-word">${html}</td></tr></table>`;
const steps = (lines: string[]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px">${lines.map((l, i) => `<tr><td width="44" valign="top" style="padding:8px 0;font:800 34px/1 ${BIG};color:${GREEN}">${i + 1}</td><td valign="top" style="padding:9px 0;font:400 17px/1.45 ${TEXT};color:${INK}">${esc(l.replace(/^\d+\.\s*/, ""))}</td></tr>`).join("")}</table>`;

function body(text: string) {
  let links = 0, quoteNext = false;
  return text.split(/\n{2,}/).map((block) => {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean), quote = quoteNext;
    quoteNext = false;
    if (!lines.length) return "";
    if (lines.join("|") === "Corey|Tour It") return p(`Corey<br><span style="color:${MUT}">Tour It</span>`);
    if (lines.every((l) => /^\d+\.\s/.test(l))) return steps(lines);
    const last = lines[lines.length - 1];
    if (LINK.test(last)) {
      const before = lines.slice(0, -1).join(" ").replace(/:$/, links ? ":" : ".");
      // The first link is the thing to do. Any other one is there to copy.
      return (before ? p(esc(before)) : "") + (links++ ? box(`<a href="${esc(last)}" style="color:${GREEN}">${esc(last)}</a>`) : button(last));
    }
    if (/:$/.test(last)) quoteNext = true;
    return quote ? box(lines.map(esc).join("<br>")) : p(lines.map(esc).join("<br>"));
  }).join("");
}

export function dress(subject: string, text: string, look: Look = {}): string {
  const title = esc(look.title ?? subject), over = look.over ? esc(look.over) : "", photo = look.photo === undefined ? HERO.kiawah.path : look.photo;
  const peek = esc(text.split("\n").find((l) => l.trim() && !LINK.test(l.trim())) ?? "").slice(0, 140);
  const head = photo
    ? `<tr><td style="font-size:0;line-height:0"><img src="${esc(sized(photo))}" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr><tr><td style="padding:28px 32px 4px">${over ? `<p style="margin:0 0 6px;font:700 16px/1.3 ${TEXT};color:${GREEN}">${over}</p>` : ""}<h1 style="margin:0;font:800 44px/.95 ${BIG};color:${INK}">${title}</h1></td></tr>`
    : `<tr><td bgcolor="#1c5a2e" style="background:linear-gradient(165deg,#3f9a54,#1c5a2e);padding:44px 32px 30px">${over ? `<p style="margin:0 0 8px;font:700 16px/1.3 ${TEXT};color:${FLAG}">${over}</p>` : ""}<h1 style="margin:0;font:800 50px/.92 ${BIG};color:#ffffff">${title}</h1></td></tr>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(subject)}</title><style>
@font-face{font-family:'Sofia Sans';src:url(${CANONICAL_HOST}/email/sofia.woff2) format('woff2');font-weight:1 1000}
@font-face{font-family:'Sofia Sans Extra Condensed';src:url(${CANONICAL_HOST}/email/sofia-condensed.woff2) format('woff2');font-weight:1 1000}
</style></head><body style="margin:0;padding:0;background:#eef5ea"><div style="display:none;max-height:0;overflow:hidden">${peek}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#eef5ea"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px"><tr><td style="padding:0 4px 16px"><a href="${CANONICAL_HOST}"><img src="${CANONICAL_HOST}/tour-it-logo-light.png" width="119" height="44" alt="Tour It" style="display:block;border:0"></a></td></tr></table>
<table role="presentation" width="600" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="width:100%;max-width:600px;border-radius:14px;overflow:hidden">${head}<tr><td style="padding:22px 32px 18px">${body(text)}</td></tr></table>
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px"><tr><td style="padding:18px 8px;font:400 14px/1.5 ${TEXT};color:${MUT}">${esc(look.why ?? "You're getting this because of a golf trip on Tour It.")} Questions? Just reply.</td></tr></table>
</td></tr></table></body></html>`;
}
