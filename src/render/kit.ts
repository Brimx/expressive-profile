import metrics from "./metrics.json";
import { fontData } from "./fontdata";
import type { Icons, Palette, ShapeName } from "./types";

const families = {
  notch: ["Stack Sans Notch", 700, "sans-serif"],
  headline: ["Stack Sans Headline", 600, "sans-serif"],
  body: ["Stack Sans Text", 400, "sans-serif"],
  mono: ["Profile Mono", 400, "monospace"],
} as const;
type Face = keyof typeof families;
const advances: Record<Face, Record<string, number>> = metrics;
const segmenter = new Intl.Segmenter();

export function esc(s: string) {
  return s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff\ufffe\uffff]/gu, "�")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
}

export function textWidth(s: string, size: number, face: Face = "body") {
  let width = 0;
  for (const c of s.normalize("NFC")) width += advances[face][c] ?? (/\p{Mark}/u.test(c) ? 0 : 1.25);
  return width * size * 1.02;
}

export function wrap(s: string, size: number, width: number, face: Face = "body") {
  const out: string[] = [];
  let line = "";
  for (const word of s.split(/\s+/).filter(Boolean)) {
    const trial = line ? `${line} ${word}` : word;
    if (textWidth(trial, size, face) <= width) {
      line = trial;
      continue;
    }
    if (line) out.push(line);
    line = word;
    if (textWidth(word, size, face) <= width) continue;
    line = "";
    for (const { segment } of segmenter.segment(word)) {
      if (line && textWidth(line + segment, size, face) > width) {
        out.push(line);
        line = "";
      }
      line += segment;
    }
  }
  if (line) out.push(line);
  return out;
}

export function fitSize(s: string, size: number, width: number, face: Face = "body") {
  return Math.min(size, width / (textWidth(s, 1, face) || 1));
}

export function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((x, i) => Math.round(x + (pb[i] - x) * t).toString(16).padStart(2, "0")).join("");
}

// The web editor still uses these shapes for its own branding.
const shapeParams: Record<ShapeName, [number, number, number]> = {
  cookie: [9, 0.07, 1],
  cookie12: [12, 0.05, 1],
  clover: [4, 0.2, 1],
  sunny: [8, 0.1, 2.2],
  flower: [8, 0.16, 1],
  pill: [2, 0, 1],
  soft: [4, 0.05, 0.6],
  gem: [6, 0.07, 1.6],
};

export function radii(kind: ShapeName) {
  const [n, amplitude, sharpness] = shapeParams[kind];
  return Array.from({ length: 180 }, (_, i) => {
    const c = Math.cos(n * 2 * Math.PI * i / 180);
    return 1 - amplitude + amplitude * Math.sign(c) * Math.abs(c) ** (1 / sharpness);
  });
}

export function radiiPath(rs: number[], cx: number, cy: number, r: number) {
  const pts = rs.map((k, i) => {
    const t = (2 * Math.PI * i) / rs.length - Math.PI / 2;
    return `${(cx + r * k * Math.cos(t)).toFixed(1)} ${(cy + r * k * Math.sin(t)).toFixed(1)}`;
  });
  return "M" + pts.join(" L") + " Z";
}

export function rect(x: number, y: number, w: number, h: number, fill: string, stroke?: string, radius = 3) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ""}/>`;
}

export function hanko(p: Palette, x: number, y: number, size: number) {
  return `<g transform="translate(${x} ${y}) scale(${size / 24})">${rect(0, 0, 24, 24, p.hanko)}` +
    `<path d="M6 7h12M8 12h8m-5 0v5m-4 0h10" fill="none" stroke="${p.panel}" stroke-width="1.5"/></g>`;
}

export function disc(p: Palette, cx: number, cy: number, r: number, label: string, labelFill = p.list, labelRadius = r * 0.42) {
  const grooves: string[] = [];
  for (let radius = r - 5, n = 0; radius > labelRadius + 2; radius -= 4, n++) {
    const stroke = n % 2 ? p.primary : p.outline;
    grooves.push(`<circle r="${radius}" stroke="${stroke}" stroke-opacity="${n % 2 ? ".16" : ".48"}"/>`);
  }
  const seal = r * 0.16;
  return `<g transform="translate(${cx} ${cy})"><circle r="${r}" fill="${p.disc}" stroke="${p.outline}"/>` +
    `<g class="spin"><circle r="${r}" fill="none" stroke="none"/>` +
    `<g fill="none" stroke-width="1">${grooves.join("")}` +
    `<path d="M${-r * 0.83} 0a${r * 0.83} ${r * 0.83} 0 0 1 ${r * 0.44} ${-r * 0.73}" stroke="${p.outline}" opacity=".6"/></g>` +
    hanko(p, r * 0.49, -r * 0.40, seal) + `</g>` +
    `<circle r="${labelRadius}" fill="${labelFill}" stroke="${p.outline}"/>${label}` +
    `<circle r="${Math.max(1.5, r * 0.043)}" fill="${p.panel}" stroke="${p.outline}" stroke-width="1"/></g>`;
}

export function seigaiha(w: number, h: number, p: Palette) {
  const arcs: string[] = [];
  for (const [x, y] of [[0, 16], [32, 16], [16, 32]]) {
    for (const r of [4, 8, 12, 16]) arcs.push(`M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0`);
  }
  return `<defs><clipPath id="seigaiha-frame"><rect width="${w}" height="${h}"/></clipPath>` +
    `<pattern id="seigaiha" width="32" height="32" patternUnits="userSpaceOnUse">` +
    `<path d="${arcs.join(" ")}" fill="none" stroke="${p.outline}"/></pattern></defs>` +
    rect(0, 0, w, h, p.panel) +
    `<g clip-path="url(#seigaiha-frame)"><rect class="drift" x="-32" width="${w + 64}" height="${h}" fill="url(#seigaiha)" opacity=".55"/></g>`;
}

export function icon(icons: Icons, name: string, x: number, y: number, size: number, fill: string) {
  if (name.startsWith("brand:")) {
    const b = icons.brand[name.slice(6)];
    if (!b) return "";
    return `<path d="${b.d}" fill="${fill}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(size / 24).toFixed(4)})"/>`;
  }
  const d = icons.symbol[name];
  if (!d) return "";
  const s = size / 960;
  return `<path d="${d}" fill="${fill}" transform="translate(${x.toFixed(1)} ${(y + 960 * s).toFixed(1)}) scale(${s.toFixed(4)})"/>`;
}

export function txt(
  x: number, y: number, s: string, size: number, fill: string,
  { face = "body", anchor = "start" }: { face?: Face; anchor?: "start" | "middle" | "end" } = {},
) {
  return `<text class="font-${face}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${fill}" text-anchor="${anchor}" font-size="${size.toFixed(2)}">${esc(s.normalize("NFC"))}</text>`;
}

const motionCSS = `
.reveal{animation:reveal 400ms ease-in-out both}
.enter{animation:enter 200ms ease-in-out both}
.pop{transform-box:fill-box;transform-origin:center;animation:pop 320ms cubic-bezier(.2,.9,.3,1.2) both}
.stamp{transform-box:fill-box;transform-origin:center;animation:stamp 300ms cubic-bezier(.2,.9,.3,1.2) both}
.float{animation:float 6s ease-in-out infinite}
.drift{animation:drift 14s linear infinite}
.grow{transform-box:fill-box;transform-origin:left center;animation:grow 500ms ease-out both}
.fade{animation:fade 400ms ease-in-out both}
.spin{transform-box:fill-box;transform-origin:center;animation:spin 1800ms linear infinite}
@keyframes reveal{from{opacity:.7}}
@keyframes enter{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}
@keyframes stamp{from{opacity:0;transform:scale(1.35)}to{opacity:1;transform:scale(1)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes drift{to{transform:translateX(-32px)}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.reveal,.enter,.pop,.stamp,.float,.drift,.grow,.fade,.spin{animation:none}}`;

export function svg(w: number, h: number, body: string, title: string, motion = true) {
  const fonts = (Object.keys(families) as Face[]).filter((face) => body.includes(`class="font-${face}"`)).map((face) => {
    const [family, weight, fallback] = families[face];
    return `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${fontData[face]}) format('woff2');font-weight:${weight}}` +
      `.font-${face}{font-family:'${family}',${fallback};font-weight:${weight};font-kerning:none}`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}" viewBox="0 0 ${+w.toFixed(2)} ${+h.toFixed(2)}" role="img" aria-label="${esc(title)}">` +
    `<title>${esc(title)}</title><style>${fonts}${motion ? motionCSS : ""}</style>${body}</svg>`;
}

export function chip(
  icons: Icons, p: Palette, x: number, y: number, label: string,
  { glyph, bg = p.chip, fg = p.onSurface, face = "body", maxWidth = 840 }: { glyph?: string; bg?: string; fg?: string; face?: Face; maxWidth?: number } = {},
): [string, number] {
  const pad = 12;
  const lead = glyph ? 22 : 0;
  const size = fitSize(label, face === "mono" ? 12 : 14, maxWidth - 2 * pad - lead, face);
  const w = Math.ceil(2 * pad + lead + textWidth(label, size, face));
  return [
    rect(x, y, w, 28, bg) +
      (glyph ? icon(icons, glyph, x + pad, y + 7, 14, fg) : "") +
      txt(x + pad + lead, y + 14 + size * 0.34, label, size, fg, { face }),
    w,
  ];
}
