"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Volume2, VolumeX } from "lucide-react";
import { SLIDES, photoUrl } from "@/lib/group-trip/photos";
import { fontVars } from "./fonts";
import { playCup, setSoundOn, soundOn, unlockSound } from "./sound";
import css from "./groupTrip.module.css";

const LINES = ["Reading everyone's answers", "Checking dates, flights and drive times", "Lining up the best courses", "Finding something to do after 18", "Down to the final three"];
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const Pic = ({ path, alt, sizes, priority }: { path: string; alt: string; sizes: string; priority?: boolean }) => {
  const src = photoUrl(path);
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={!src.startsWith("https:")} style={{ objectFit: "cover" }} />;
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
  const spin = useRef<SVGGElement>(null);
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
      ball.current?.setAttribute("transform", `translate(${90 + x * 742} ${100 + drop * 46})`);
      spin.current?.setAttribute("transform", `rotate(${x * 1500})`);
    };
    const tick = (now: number) => {
      if (!t0 && isReady.current && now - began > 900) { t0 = now; from = p; }
      if (!t0) { p = still ? 0.5 : 0.84 * (1 - Math.exp(-(now - began) / 9000)); place(p, 0); }
      else {
        const roll = still ? 1 : Math.min(1, (now - t0) / Math.max(650, (1 - from) * 1300));
        p = from + (1 - from) * (1 - (1 - roll) ** 2);
        if (roll >= 1 && !end) { end = now; playCup(); setHoled(true); finish = window.setTimeout(() => done.current(), still ? 500 : 1500); }
        place(1, end ? Math.min(1, ((now - end) / 190) ** 2) : 0);
        if (roll < 1) place(p, 0);
        if (end && now - end > 260) return;
      }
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
        <defs><clipPath id="gt-hole"><path d="M0 -200H1000V118H862A30 9 0 0 1 802 118H0Z" /></clipPath></defs>
        <path d="M0 66C220 34 420 70 640 58S900 44 1000 56V190H0Z" fill="#3f9a4e" />
        <path d="M0 96C240 74 480 100 700 88S930 78 1000 86V190H0Z" fill="#4fb05e" />
        <ellipse cx="832" cy="118" rx="30" ry="9" fill="#0c2314" />
        <g className={holed ? css.wave : undefined} style={{ transformOrigin: "832px 116px" }}>
          <path d="M832 116V-40" stroke="#fff" strokeWidth="4.5" /><path d="M834 -40L900 -20L834 2Z" fill="#ffcf33" />
        </g>
        <g clipPath="url(#gt-hole)">
          <g ref={ball} transform="translate(90 100)">
            <circle r="16" fill="#fff" /><g ref={spin} transform="translate(0 0)"><circle r="1.8" cx="-5" cy="-3" fill="#c9d3c9" /><circle r="1.8" cx="4" cy="-6" fill="#c9d3c9" /><circle r="1.8" cx="6" cy="4" fill="#c9d3c9" /><circle r="1.8" cx="-3" cy="6" fill="#c9d3c9" /></g>
          </g>
        </g>
      </svg>
    </div>
  );
}
