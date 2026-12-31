import localFont from "next/font/local";

// Sofia Sans, one family for everything. The extra condensed cut reads like a
// hand-set leaderboard. Hosted here, SIL Open Font License (src/fonts/sofia-sans/OFL.txt).
const display = localFont({ src: "../../fonts/sofia-sans/sofia-sans-extra-condensed-latin-wght-normal.woff2", weight: "1 1000", variable: "--gt-display", display: "swap" });
const text = localFont({ src: "../../fonts/sofia-sans/sofia-sans-latin-wght-normal.woff2", weight: "1 1000", variable: "--gt-text", display: "swap" });

export const fontVars = `${display.variable} ${text.variable}`;
