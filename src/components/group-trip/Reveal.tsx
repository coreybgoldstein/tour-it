"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Volume2, VolumeX } from "lucide-react";
import { SLIDES, photoUrl } from "@/lib/group-trip/photos";
import { fontVars } from "./fonts";
import { dimples } from "./golfBall";
import { playCup, setSoundOn, soundOn, unlockSound } from "./sound";
import css from "./groupTrip.module.css";

const LINES = ["Reading everyone's answers", "Checking dates, flights and drive times", "Lining up the best courses", "Finding something to do after 18", "Down to the final three"];
// Everything below is in the green's own 1000 x 190 units.
const CUP = 800, LIP = 122, R = 23, START = 60, STRIPS = 26, FLAG_W = 118, FLAG_H = 84, FLAG_Y = -78;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const Pic = ({ path, alt, sizes, priority, low }: { path: string; alt: string; sizes: string; priority?: boolean; /** Wide crops keep the ground, not the sky. */ low?: boolean }) => {
  const src = photoUrl(path);
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={!src.startsWith("https:")} style={{ objectFit: "cover", objectPosition: low ? "50% 85%" : undefined }} />;
};

/**
 * Full-screen wait while the trips get picked. A putt creeps toward the hole
 * the whole time, and drops when they're ready.
 */
export default function Reveal({ name, ready, onDone }: { name: string; ready: boolean; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [holed, setHoled] = useState(false);
  const [sound, setSound] = useState(soundOn);
  const ball = useRef<SVGGElement>(null);
  const shade = useRef<SVGEllipseElement>(null);
  const dent = useRef<SVGPathElement>(null);
  const lip = useRef<SVGPathElement>(null);
  const flag = useRef<SVGGElement>(null);
  const done = useRef(onDone);
  const isReady = useRef(ready);
  useEffect(() => { done.current = onDone; isReady.current = ready; }, [onDone, ready]);

  useEffect(() => {
    const t = setInterval(() => setI((n) => n + 1), 3400);
    const y = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { clearInterval(t); document.body.style.overflow = y; };
  }, []);

  useEffect(() => {
    let raf = 0, end = 0, p = 0, from = 0, t0 = 0, finish = 0;
    const still = calm(), began = performance.now();
    const place = (x: number, drop: number) => {
      const at = START + x * (CUP - START);
      ball.current?.setAttribute("transform", `translate(${at} ${LIP - R + drop})`);
      shade.current?.setAttribute("cx", String(at + 5));
      shade.current?.setAttribute("opacity", drop > 2 || x > 0.965 ? "0" : ".3");
      const [d, l] = dimples((at - START) / R, R);
      dent.current?.setAttribute("d", d);
      lip.current?.setAttribute("d", l);
    };
    // The flag is cut into strips and each one rides the same breeze.
    const breeze = (now: number, gust: number) => {
      const strips = flag.current?.children;
      if (strips) for (let k = 0; k < strips.length; k++) {
        const [y0, y1] = [k, k + 1].map((n) => { const far = n / STRIPS; return Math.sin(now / 260 - far * 5.2) * far * (5 + gust * 5); });
        // Lean each strip to meet the next one, so the edges stay smooth.
        const lean = (y1 - y0) / (FLAG_W / STRIPS), x = CUP + 3 + (k * FLAG_W) / STRIPS;
        strips[k].setAttribute("transform", `matrix(1 ${lean.toFixed(4)} 0 1 0 ${(y0 - lean * x).toFixed(3)})`);
      }
    };
    // Falls, knocks off the bottom, settles.
    const fall = (ms: number) => { const t = ms / 1000; return t < 0.2 ? 74 * (t / 0.2) ** 2 : 74 - Math.max(0, 13 * Math.sin(((t - 0.2) / 0.16) * Math.PI)) * +(t < 0.36); };
    const tick = (now: number) => {
      if (!t0 && isReady.current && now - began > 900) { t0 = now; from = p; }
      if (!t0) { p = still ? 0.5 : 0.84 * (1 - Math.exp(-(now - began) / 9000)); place(p, 0); }
      else {
        const roll = still ? 1 : Math.min(1, (now - t0) / Math.max(650, (1 - from) * 1300));
        p = from + (1 - from) * (1 - (1 - roll) ** 2);
        if (roll >= 1 && !end) { end = now; playCup(); setHoled(true); finish = window.setTimeout(() => done.current(), still ? 500 : 1500); }
        place(p, end ? fall(now - end) : 0);
      }
      if (!still) breeze(now, end ? 1 : 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(finish); };
  }, []);

  const slide = SLIDES[i % SLIDES.length];
  return (
    <div className={`${css.reveal} ${fontVars}`} role="dialog" aria-modal="true" aria-label="Picking your trips">
      {[SLIDES[(i + SLIDES.length - 1) % SLIDES.length], slide].map((s, n) => <div key={s.path} className={css.slide} data-on={n === 1}><Pic path={s.path} alt="" sizes="100vw" priority /></div>)}
      <button type="button" className={css.sound} aria-pressed={sound} onClick={() => { setSoundOn(!sound); setSound(!sound); if (!sound) unlockSound(); }}>
        {sound ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}{sound ? "Sound on" : "Sound off"}
      </button>
      <div className={css.revealText}>
        <h1>{holed ? "In the hole." : `Picking trips for ${name}`}</h1>
        <p role="status">{holed ? "Your three trips are ready." : LINES[Math.min(i, LINES.length - 1)]}</p>
      </div>
      <p className={css.credit}>{slide.name}, {slide.where}</p>
      <svg className={css.green} viewBox="0 0 1000 190" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
        <defs>
          <clipPath id="gt-hole"><path d={`M0 -200H1000V${LIP}H${CUP + 42}A42 12 0 0 1 ${CUP - 42} ${LIP}H0Z`} /></clipPath>
          <radialGradient id="gt-ball" cx=".36" cy=".28" r=".82"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#f6f8f4" /><stop offset=".8" stopColor="#cfd9cf" /><stop offset="1" stopColor="#94a698" /></radialGradient>
          <linearGradient id="gt-cup" x2="0" y2="1"><stop stopColor="#04100a" /><stop offset="1" stopColor="#20402b" /></linearGradient>
          {Array.from({ length: STRIPS }, (_, k) => <clipPath key={k} id={`gt-f${k}`}><rect x={CUP + 3 + (k * FLAG_W) / STRIPS} y={FLAG_Y - 2} width={FLAG_W / STRIPS + 0.6} height={FLAG_H + 4} /></clipPath>)}
        </defs>
        <path d="M0 66C220 34 420 70 640 58S900 44 1000 56V190H0Z" fill="#3f9a4e" />
        <path d="M0 96C240 74 480 100 700 88S930 78 1000 86V190H0Z" fill="#4fb05e" />
        <ellipse cx={CUP} cy={LIP} rx="42" ry="12" fill="url(#gt-cup)" />
        <path d={`M${CUP - 42} ${LIP}A42 12 0 0 0 ${CUP + 42} ${LIP}`} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2.2" />
        <ellipse ref={shade} cy={LIP} rx={R * 0.92} ry="5" fill="#0d3a1c" opacity=".3" />
        <path d={`M${CUP} ${LIP + 2}V${FLAG_Y - 8}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <g ref={flag}>
          {Array.from({ length: STRIPS }, (_, k) => (
            <g key={k}><g clipPath={`url(#gt-f${k})`}>
              <rect x={CUP + 2} y={FLAG_Y} width={FLAG_W + 2} height={FLAG_H} fill="#0f4425" />
              <image href="/tour-it-logo-flag.png" x={CUP + 10} y={FLAG_Y + 8} width={FLAG_W - 14} height={FLAG_H - 16} />
            </g></g>
          ))}
        </g>
        <g clipPath="url(#gt-hole)">
          <g ref={ball} transform={`translate(${START} ${LIP - R})`}>
            <circle r={R} fill="url(#gt-ball)" />
            <path ref={dent} fill="#7f9486" fillOpacity=".5" /><path ref={lip} fill="#fff" fillOpacity=".72" />
          </g>
        </g>
      </svg>
    </div>
  );
}
