"use client";

import { useEffect } from "react";

const SIZE = 64;

function paint(ctx: CanvasRenderingContext2D, shift: number) {
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = "#003057";
  ctx.fillRect(0, 0, SIZE, SIZE);

  const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  ctx.font = `700 46px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const x = -SIZE + shift * SIZE * 2.4;
  const gradient = ctx.createLinearGradient(x, 0, x + SIZE * 1.3, SIZE);
  gradient.addColorStop(0, "#B3A369");
  gradient.addColorStop(0.5, "#FFF6D0");
  gradient.addColorStop(1, "#B3A369");
  ctx.fillStyle = gradient;
  ctx.fillText("S", SIZE / 2, SIZE / 2 + 1);
}

export function FaviconMark() {
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let timer = 0;

    const draw = () => {
      paint(ctx, reduce ? 0.42 : (frame % 48) / 48);
      const href = canvas.toDataURL("image/png");
      const links = document.querySelectorAll<HTMLLinkElement>("link[rel='icon'], link[rel='shortcut icon']");
      if (links.length === 0) {
        const link = document.createElement("link");
        link.rel = "icon";
        link.type = "image/png";
        link.href = href;
        document.head.appendChild(link);
      } else {
        links.forEach((link) => {
          link.type = "image/png";
          link.href = href;
        });
      }
      frame += 1;
    };

    const start = () => {
      draw();
      if (!reduce) timer = window.setInterval(draw, 90);
    };

    if (document.fonts?.ready) {
      void document.fonts.ready.then(start);
    } else {
      start();
    }

    return () => window.clearInterval(timer);
  }, []);

  return null;
}
