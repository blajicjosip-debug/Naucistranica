"use client";

import { useEffect, useRef } from "react";

type Zvijezda = { x: number; y: number; r: number; faza: number; brzina: number; dubina: number };

/**
 * Crno-bijeli svemir: zvijezde koje trepere i rub Zemlje na dnu ekrana.
 * Sve se crta na jednom canvasu; poštuje "smanji pokrete" postavku sustava.
 */
export default function Svemir({ zemlja = true }: { zemlja?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const smanjiPokrete = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let zvijezde: Zvijezda[] = [];
    let oblaci: { kut: number; dubina: number; r: number; sirina: number; alfa: number }[] = [];
    let svjetla: { u: number; dubina: number; v: number; alfa: number; faza: number }[] = [];
    let mis = { x: 0, y: 0 };
    let okvir = 0;

    function postavi() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const broj = Math.round((w * h) / 2600);
      zvijezde = Array.from({ length: broj }, () => {
        const dubina = Math.random();
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: dubina > 0.97 ? 1.6 : dubina > 0.85 ? 1.1 : 0.6,
          faza: Math.random() * Math.PI * 2,
          brzina: 0.4 + Math.random() * 1.6,
          dubina,
        };
      });

      // "oblaci" na Zemlji, nasumični ali stabilni dok se ne promijeni veličina
      oblaci = Array.from({ length: 70 }, () => ({
        kut: Math.random() * Math.PI * 2,
        dubina: Math.random() ** 1.5,
        r: 14 + Math.random() * 40,
        sirina: 2.5 + Math.random() * 4,
        alfa: 0.05 + Math.random() * 0.12,
      }));

      // gradovi u nakupinama, kao noću iz orbite
      svjetla = [];
      for (let k = 0; k < 14; k++) {
        const u0 = Math.random() * 2 - 1;
        const d0 = 0.15 + Math.random() * 0.8;
        const n = 8 + Math.floor(Math.random() * 30);
        for (let i = 0; i < n; i++) {
          svjetla.push({
            u: u0 + (Math.random() - 0.5) * 0.08,
            dubina: Math.min(1, Math.max(0.05, d0 + (Math.random() - 0.5) * 0.15)),
            v: Math.random() > 0.85 ? 1.5 : 1,
            alfa: 0.15 + Math.random() * 0.45,
            faza: Math.random() * Math.PI * 2,
          });
        }
      }
    }

    function geometrijaZemlje() {
      const R = Math.max(w * 1.25, 1100);
      const vidljivo = Math.min(h * 0.24, 230); // koliko Zemlje viri iznad dna
      return { cx: w / 2, cy: h - vidljivo + R, R };
    }

    function crtaj(t: number) {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);

      const px = (mis.x - w / 2) / w;
      const py = (mis.y - h / 2) / h;

      // zvijezde
      for (const z of zvijezde) {
        const treptaj = smanjiPokrete ? 0.8 : 0.55 + 0.45 * Math.sin(t * 0.001 * z.brzina + z.faza);
        const pomak = (z.dubina * 12) | 0;
        const x = (z.x - px * pomak + w) % w;
        const y = (z.y - py * pomak + h) % h;
        ctx.globalAlpha = treptaj * (0.35 + z.dubina * 0.65);
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x, y, z.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!zemlja) return;
      const { cx, cy, R } = geometrijaZemlje();

      // atmosfera (sjaj iznad ruba)
      const sjaj = ctx.createRadialGradient(cx, cy, R * 0.985, cx, cy, R * 1.07);
      sjaj.addColorStop(0, "rgba(255,255,255,0.35)");
      sjaj.addColorStop(0.25, "rgba(255,255,255,0.10)");
      sjaj.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sjaj;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.07, 0, Math.PI * 2);
      ctx.fill();

      // tijelo planeta, osvijetljeno odozgo
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#000";
      ctx.fillRect(0, cy - R - 2, w, h);
      const vrh = cy - R;
      const dosegSvjetla = Math.min(R * 0.55, Math.max(w, 560) * 0.62);
      const svjetlo = ctx.createRadialGradient(cx, vrh - R * 0.04, 0, cx, vrh - R * 0.04, dosegSvjetla);
      svjetlo.addColorStop(0, "#7a7a7a");
      svjetlo.addColorStop(0.25, "#3a3a3a");
      svjetlo.addColorStop(0.55, "#111");
      svjetlo.addColorStop(1, "#000");
      ctx.fillStyle = svjetlo;
      ctx.fillRect(0, vrh, w, h - vrh);

      // oblaci: razvučene mrlje uz površinu koje polako plove
      const pomakOblaka = smanjiPokrete ? 0 : t * 0.0000025;
      for (const o of oblaci) {
        const raspon = Math.asin(Math.min(1, (w * 0.7) / R));
        let kut = o.kut + pomakOblaka;
        kut = ((((kut + raspon) % (2 * raspon)) + 2 * raspon) % (2 * raspon)) - raspon - Math.PI / 2;
        const r = R - o.dubina * Math.min(h * 0.3, 260);
        const x = cx + Math.cos(kut) * r;
        const y = cy + Math.sin(kut) * r;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(kut + Math.PI / 2);
        ctx.scale(o.sirina, 1);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, o.r);
        g.addColorStop(0, `rgba(255,255,255,${o.alfa})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // svjetla gradova na tamnijim dijelovima
      for (const s of svjetla) {
        const x = cx + s.u * w * 0.75;
        const dy = Math.sqrt(Math.max(0, R * R - (x - cx) ** 2));
        const y = cy - dy + s.dubina * Math.min(h * 0.3, 260);
        if (y > h) continue;
        const sjajGrada = smanjiPokrete ? 1 : 0.75 + 0.25 * Math.sin(t * 0.002 + s.faza);
        ctx.globalAlpha = s.alfa * sjajGrada;
        ctx.fillStyle = "#fff";
        ctx.fillRect(x, y, s.v, s.v);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // tanki svijetli rub
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    function petlja(t: number) {
      crtaj(t);
      if (!smanjiPokrete) okvir = requestAnimationFrame(petlja);
    }

    function naMis(e: PointerEvent) {
      mis = { x: e.clientX, y: e.clientY };
    }
    function naVelicinu() {
      postavi();
      if (smanjiPokrete) crtaj(0);
    }

    postavi();
    mis = { x: w / 2, y: h / 2 };
    okvir = requestAnimationFrame(petlja);
    window.addEventListener("resize", naVelicinu);
    window.addEventListener("pointermove", naMis);
    return () => {
      cancelAnimationFrame(okvir);
      window.removeEventListener("resize", naVelicinu);
      window.removeEventListener("pointermove", naMis);
    };
  }, [zemlja]);

  return <canvas ref={ref} className="svemir" aria-hidden="true" />;
}
