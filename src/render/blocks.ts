import { chip, disc, esc, fitSize, hanko, icon, mix, rect, seigaiha, svg, textWidth, txt, wrap } from "./kit";
import type { Config, Data, Icons, LinkButton, Palette, Repo, Social } from "./types";

export const W = 840;
export const REPO_URL = "https://github.com/Brimx/expressive-profile";
export const SITE_URL = "https://metawka.github.io/expressive-profile/";
const PAD = 24;
const INNER = W - PAD * 2;
const GAP = 8;
const CARD_WIDTH = (W - 16) / 2;

const ICON_RULES: [string[], string][] = [
  [["zip", "archive", "7-zip", "rar"], "folder_zip"],
  [["music", "audio", "spotify", "player", "sound"], "music_note"],
  [["dictat", "speech", "voice", "whisper", "mic"], "mic"],
  [["tracker", "screen time", "activity", "monitor", "stats"], "monitoring"],
  [["discord"], "brand:discord"],
  [["game", "minecraft", "mod "], "sports_esports"],
  [["site", "website", "web ", "landing", "portfolio"], "language"],
  [["launcher", "installer"], "deployed_code"],
  [["theme", "design", "ui kit", "palette"], "palette"],
  [["terminal", "cli", "shell", "dotfiles", "hyprland"], "terminal"],
];

const LANG_ICONS: Record<string, string> = {
  Rust: "brand:rust",
  Python: "brand:python",
  TypeScript: "brand:typescript",
  JavaScript: "brand:javascript",
  "C#": "brand:dotnet",
  Java: "brand:openjdk",
  Go: "brand:go",
  Kotlin: "brand:kotlin",
  Swift: "brand:swift",
  "C++": "brand:cplusplus",
  Dart: "brand:dart",
  PHP: "brand:php",
  HTML: "brand:html5",
  CSS: "brand:css",
  Vue: "brand:vuedotjs",
  Svelte: "brand:svelte",
};

export const AUTO_ICONS = [...new Set([...ICON_RULES.map(([, n]) => n), ...Object.values(LANG_ICONS), "code"])];

interface Ctx {
  c: Config;
  d: Data;
  p: Palette;
  i: Icons;
}

function panel(p: Palette, w: number, h: number, fill = p.panel) {
  return rect(0.5, 0.5, w - 1, h - 1, fill, p.outline);
}

function tile({ p, i }: Ctx, name: string, x: number, y: number, size = 32) {
  return rect(x, y, size, size, p.list) + icon(i, name, x + (size - 18) / 2, y + (size - 18) / 2, 18, p.onSurfaceVariant);
}

function sectionTitle(ctx: Ctx, label: string, glyph: string) {
  return `<g class="pop">${tile(ctx, glyph, PAD, 16)}</g>` +
    `<g class="enter" style="animation-delay:.05s">${txt(68, 39, label, fitSize(label, 20, W - 68 - PAD, "headline"), ctx.p.onSurface, { face: "headline" })}</g>`;
}

export function hero(ctx: Ctx, avatar: string | null) {
  const { c, p, i } = ctx;
  const x = 244;
  const room = W - x - 84;
  const name = c.hero.name || c.login;
  const subtitle = wrap(c.hero.subtitle, 16, room);
  let chipX = x;
  let chipY = 203 + Math.max(0, subtitle.length - 2) * 22;
  const chips: string[] = [];
  for (const item of c.hero.chips) {
    const options = { glyph: item.icon, bg: p.list, maxWidth: room };
    const [, width] = chip(i, p, chipX, chipY, item.label, options);
    if (chipX + width > x + room) {
      chipX = x;
      chipY += 28 + GAP;
    }
    chips.push(chip(i, p, chipX, chipY, item.label, options)[0]);
    chipX += width + GAP;
  }
  const h = Math.max(256, chipY + 52);
  const grid = Array.from({ length: 12 }, (_, n) => `M${548 + n * 40} 0l-${h * 0.3} ${h}`).join(" ");
  const label = avatar
    ? `<defs><clipPath id="avatar"><circle r="52"/></clipPath></defs><image href="${esc(avatar)}" x="-52" y="-52" width="104" height="104" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar)"/>`
    : txt(0, 9, [...name][0]?.toUpperCase() ?? "", 40, p.onSurface, { face: "notch", anchor: "middle" });
  const copy = [
    `<g class="enter">${txt(x, 62, c.hero.greeting, fitSize(c.hero.greeting, 16, room, "notch"), p.onSurfaceVariant, { face: "notch" })}</g>`,
    `<g class="enter" style="animation-delay:.08s">${txt(x, 124, name, fitSize(name, 64, room, "notch"), p.onSurface, { face: "notch" })}</g>`,
    ...subtitle.map((line, n) => `<g class="enter" style="animation-delay:${(0.16 + n * 0.06).toFixed(2)}s">${txt(x, 156 + n * 22, line, 16, p.onSurfaceVariant)}</g>`),
    ...chips.map((body, n) => `<g class="pop" style="animation-delay:${(0.32 + n * 0.06).toFixed(2)}s">${body}</g>`),
  ].join("");
  const body = panel(p, W, h) +
    `<defs><clipPath id="hero-frame">${rect(1, 1, W - 2, h - 2, p.panel)}</clipPath></defs>` +
    `<path d="${grid}" fill="none" stroke="${p.outline}" opacity=".25" clip-path="url(#hero-frame)"/>` +
    `<g class="float">${disc(p, 124, h / 2, 92, label, p.list, 53)}</g>` +
    `<g class="${c.hero.typing ? "reveal" : ""}">${copy}</g>` +
    `<g class="stamp" style="animation-delay:.45s">${hanko(p, W - 62, h - 62, 36)}</g>`;
  return svg(W, h, body, `${c.hero.greeting} ${name}`.trim(), c.motion);
}

export function about(ctx: Ctx) {
  const { c, p } = ctx;
  let y = 60;
  const rows = c.about.items.map((item, n) => {
    const lines = wrap(item.label, 16, INNER - 64);
    const h = Math.max(40, 20 * lines.length + 20);
    const body = rect(PAD, y, INNER, h, p.surface, undefined, 0) +
      (n ? rect(PAD, y, INNER, 1, p.rowBorder, undefined, 0) : "") +
      tile(ctx, item.icon, PAD + 8, y + 8, 24) +
      lines.map((line, i) => txt(PAD + 44, y + 26 + i * 20, line, 16, p.onSurface)).join("");
    y += h;
    return `<g class="enter" style="animation-delay:${(0.04 + n * 0.05).toFixed(2)}s">${body}</g>`;
  });
  const h = y + 20;
  return svg(W, h, panel(p, W, h) + sectionTitle(ctx, c.about.title, "favorite") + rows.join(""), c.about.title, c.motion);
}

export function stack(ctx: Ctx) {
  const { c, p, i } = ctx;
  let y = 60;
  const rows = c.stack.groups.map((group, n) => {
    const top = y;
    const left = PAD + 12;
    const width = INNER - 24;
    const labels = wrap(group.title, 14, width, "headline");
    const title = labels.map((line, index) => txt(left, top + 24 + index * 18, line, 14, p.onSurfaceVariant, { face: "headline" })).join("");
    y += 12 + labels.length * 18 + (labels.length && group.items.length ? 6 : 0);
    let x = left;
    const chips = group.items.map((item) => {
      const options = { glyph: item.icon, maxWidth: width };
      const [, w] = chip(i, p, x, y, item.label, options);
      if (x + w > left + width) {
        x = left;
        y += 28 + GAP;
      }
      const [body] = chip(i, p, x, y, item.label, options);
      x += w + GAP;
      return body;
    });
    y += (chips.length ? 28 : 0) + 12;
    return `<g class="enter" style="animation-delay:${(0.04 + n * 0.07).toFixed(2)}s">${rect(PAD, top, INNER, y - top, p.surface, undefined, 0) +
      (n ? rect(PAD, top, INNER, 1, p.rowBorder, undefined, 0) : "") + title + chips.join("")}</g>`;
  });
  const h = y + 20;
  return svg(W, h, panel(p, W, h) + sectionTitle(ctx, c.stack.title, "code") + rows.join(""), c.stack.title, c.motion);
}

function pickIcon(repo: Repo) {
  const hay = ` ${repo.name} ${repo.text} ${repo.topics.join(" ")} `.toLowerCase().replace(/-/g, " ");
  for (const [keys, name] of ICON_RULES) if (keys.some((k) => hay.includes(k))) return name;
  return (repo.language && LANG_ICONS[repo.language]) || "code";
}

export function isFeatured(c: Config, repo: Repo) {
  return c.projects.featured?.toLowerCase() === repo.name.toLowerCase();
}

export function projectList(c: Config, d: Data) {
  const repos = c.projects.source === "manual"
    ? c.projects.repos.flatMap((name) => {
        const repo = d.all.find((r) => r.name.toLowerCase() === name.toLowerCase());
        return repo ? [repo] : [];
      })
    : d.pins;
  const featured = repos.find((repo) => isFeatured(c, repo));
  return featured ? [featured, ...repos.filter((repo) => repo !== featured)] : repos;
}

export function projectView(c: Config, repo: Repo) {
  const o = c.projects.overrides[repo.name] ?? {};
  const tags = repo.language ? [repo.language] : [];
  if (`${repo.text} ${repo.topics.join(" ")}`.toLowerCase().includes("winui") && !tags.includes("WinUI 3")) tags.push("WinUI 3");
  return { title: repo.name, text: o.text || repo.text || c.projects.empty, icon: o.icon || pickIcon(repo), tags };
}

const PROJECT_VIEWS = {
  featured: { w: W, x: 206, titleY: 61, descY: 94, minHeight: 184 },
  grid: { w: CARD_WIDTH, x: PAD, titleY: 83, descY: 109, minHeight: 180 },
};

function projectLayout(c: Config, repo: Repo) {
  const featured = isFeatured(c, repo);
  const view = projectView(c, repo);
  const layout = PROJECT_VIEWS[featured ? "featured" : "grid"];
  const lines = wrap(view.text, 14, layout.w - layout.x - PAD);
  const h = Math.max(layout.minHeight, layout.descY + Math.max(0, lines.length - 1) * 20 + 63);
  return { ...view, ...layout, featured, lines, h };
}

export function sharedProjectHeight(c: Config, repos: Repo[]) {
  return Math.max(0, ...repos.filter((repo) => !isFeatured(c, repo)).map((repo) => projectLayout(c, repo).h));
}

export function card(ctx: Ctx, repo: Repo, gridHeight: number) {
  const { c, p, i } = ctx;
  const { w, x, titleY, descY, title, icon: glyph, tags, featured, lines, h: ownHeight } = projectLayout(c, repo);
  const h = featured ? ownHeight : gridHeight;
  const b = [panel(p, w, h, p.surface)];
  if (featured) {
    const cy = h / 2;
    b.push(rect(9, 1, 6, h - 2, p.paper, undefined, 0));
    b.push(`<g class="pop" style="animation-delay:.04s">${disc(p, 110, cy, 68, icon(i, glyph, -15, -22, 30, p.panel), p.paper)}</g>`);
  } else {
    b.push(`<g class="pop" style="animation-delay:.04s">${tile(ctx, glyph, PAD, 20, 34)}</g>`);
  }
  b.push(`<g class="pop" style="animation-delay:.16s">${icon(i, "arrow_outward", w - PAD - 18, 24, 18, p.onSurfaceVariant)}</g>`);
  const titleSize = featured ? 28 : 20;
  const fork = repo.fork ? ` · ${c.projects.fork}` : "";
  const titleText = `${title}${fork}`;
  b.push(`<g class="enter" style="animation-delay:.12s">${txt(x, titleY, titleText, fitSize(titleText, titleSize, w - x - PAD - 24, "headline"), p.onSurface, { face: "headline" })}</g>`);
  lines.forEach((line, n) => b.push(`<g class="enter" style="animation-delay:${(0.2 + n * 0.04).toFixed(2)}s">${txt(x, descY + n * 20, line, 14, p.onSurfaceVariant)}</g>`));
  const starText = String(repo.stars);
  const starWidth = textWidth(starText, 14, "mono");
  const footerY = h - 45;
  const tagWidth = (w - x - PAD - starWidth - 32 - (tags.length - 1) * GAP) / Math.max(1, tags.length);
  let tagX = x;
  tags.forEach((tag, n) => {
    const [body, tw] = chip(i, p, tagX, footerY, tag, { face: "mono", maxWidth: tagWidth });
    b.push(`<g class="pop" style="animation-delay:${(0.3 + n * 0.05).toFixed(2)}s">${body}</g>`);
    tagX += tw + GAP;
  });
  b.push(`<g class="fade" style="animation-delay:.36s">${icon(i, "star", w - PAD - starWidth - 21, footerY + 6, 16, p.onSurfaceVariant)}` +
    `${txt(w - PAD, footerY + 19, starText, 14, p.onSurface, { face: "mono", anchor: "end" })}</g>`);
  return svg(w, h, b.join(""), title, c.motion);
}

export function stats(ctx: Ctx) {
  const { c, d, p } = ctx;
  const s = c.stats;
  const tiles = [
    ["star", d.stars, s.stars],
    ["commit", d.contributions, s.contributions],
    ["book_2", d.repos, s.repos],
    ["group", d.followers, s.followers],
  ] as const;
  const tileWidth = 184;
  const cardText = tiles.map(([, , label]) => wrap(label, 14, tileWidth - 24));
  const tileHeight = Math.max(82, 66 + Math.max(...cardText.map((lines) => lines.length)) * 16);
  const b: string[] = [];
  tiles.forEach(([glyph, value], n) => {
    const x = PAD + (n % 2) * (tileWidth + GAP);
    const y = 60 + Math.floor(n / 2) * (tileHeight + GAP);
    const num = String(value);
    b.push(`<g class="pop" style="animation-delay:${(0.04 + n * 0.06).toFixed(2)}s">` +
      rect(x, y, tileWidth, tileHeight, p.surface, p.rowBorder) +
      tile(ctx, glyph, x + 12, y + 12) +
      txt(x + 56, y + 37, num, fitSize(num, 28, tileWidth - 68, "mono"), p.onSurface, { face: "mono" }) +
      cardText[n].map((line, i) => txt(x + 12, y + 65 + i * 16, line, 14, p.onSurfaceVariant)).join("") +
      `</g>`);
  });
  const rx = 424;
  const calendarWidth = W - PAD - rx;
  const cellWidth = (calendarWidth - 6 * GAP) / 7;
  const cellHeight = 40;
  const calendarTitle = wrap(s.calendar, 14, calendarWidth, "headline");
  const titleHeight = calendarTitle.length * 18;
  const cellY = 91 + titleHeight;
  calendarTitle.forEach((line, n) => b.push(`<g class="enter" style="animation-delay:${(0.06 + n * 0.04).toFixed(2)}s">${txt(rx, 72 + n * 18, line, 14, p.onSurfaceVariant, { face: "headline" })}</g>`));
  [...s.weekdays].slice(0, 7).forEach((letter, n) => {
    b.push(`<g class="fade" style="animation-delay:${(0.12 + n * 0.015).toFixed(3)}s">${txt(rx + n * (cellWidth + GAP) + cellWidth / 2, cellY - 9, letter, 12, p.onSurfaceVariant, { face: "mono", anchor: "middle" })}</g>`);
  });
  const levels = [p.list, mix(p.list, p.primary, 0.22), mix(p.list, p.primary, 0.46), mix(p.list, p.primary, 0.82), p.primary];
  const peak = Math.max(1, ...d.days.flat().map((day) => day?.c ?? 0));
  d.days.forEach((week, row) => week.slice(0, 7).forEach((day, column) => {
    const x = rx + column * (cellWidth + GAP);
    const y = cellY + row * (cellHeight + GAP);
    const delay = (0.2 + (row * 7 + column) * 0.015).toFixed(3);
    if (!day) {
      b.push(`<g class="pop" style="animation-delay:${delay}s">${rect(x, y, cellWidth, cellHeight, p.inset, p.rowBorder)}</g>`);
      return;
    }
    const lvl = day.c === 0 ? 0 : Math.ceil((4 * day.c) / peak);
    const fg = lvl >= 3 ? p.onPrimary : p.onSurface;
    b.push(`<g class="pop" style="animation-delay:${delay}s">${rect(x, y, cellWidth, cellHeight, levels[lvl], day.today ? p.onSurface : undefined)}` +
      `${txt(x + cellWidth / 2, y + 25, String(day.day), 14, fg, { face: "mono", anchor: "middle" })}</g>`);
  }));

  let y = Math.max(60 + 2 * tileHeight + GAP, cellY + d.days.length * (cellHeight + GAP) - GAP) + 24;
  const languages = s.showLanguages ? d.languages.filter(([, bytes]) => bytes > 0) : [];
  if (languages.length) {
    const title = wrap(s.languages, 14, INNER, "headline");
    title.forEach((line, n) => b.push(`<g class="enter" style="animation-delay:${(0.08 + n * 0.04).toFixed(2)}s">${txt(PAD, y + 10 + n * 18, line, 14, p.onSurfaceVariant, { face: "headline" })}</g>`));
    y += title.length * 18;
    const total = languages.reduce((sum, [, bytes]) => sum + bytes, 0);
    const available = INNER - (languages.length - 1) * 3;
    const widths = languages.map(([, bytes]) => Math.max(3, (available * bytes) / total));
    const scale = available / widths.reduce((sum, width) => sum + width, 0);
    const colors = [p.paper, p.onSurfaceVariant, p.outline, p.accentHalo, p.rowBorder, p.hanko, p.onSurface];
    let barX = PAD;
    const bar: string[] = [];
    widths.forEach((width, n) => {
      bar.push(rect(barX, y, width * scale, 6, colors[n % colors.length], undefined, 3));
      barX += width * scale + 3;
    });
    b.push(`<g class="grow" style="animation-delay:.42s">${bar.join("")}</g>`);
    y += 25;
    let x = PAD;
    languages.forEach(([name, bytes], n) => {
      const label = `${name} ${(100 * bytes / total).toFixed(1).replace(/\.0$/, "")}%`;
      const size = fitSize(label, 12, INNER - 15, "mono");
      const width = 15 + textWidth(label, size, "mono");
      if (x + width > W - PAD) {
        x = PAD;
        y += 20;
      }
      b.push(`<g class="fade" style="animation-delay:${(0.5 + n * 0.03).toFixed(2)}s">${rect(x, y - 8, 7, 7, colors[n % colors.length])}` +
        `${txt(x + 13, y, label, size, p.onSurfaceVariant, { face: "mono" })}</g>`);
      x += width + 16;
    });
    y += 16;
  }
  return svg(W, y, panel(p, W, y) + sectionTitle(ctx, s.title, "monitoring") + b.join(""), s.title, c.motion);
}

export function streak(ctx: Ctx) {
  const { c, d, p } = ctx;
  const s = c.streak;
  const w = (INNER - 12) / 2;
  const labels = [s.current, s.longest].map((label) => wrap(label, 14, w - 100));
  const tileHeight = Math.max(88, 66 + Math.max(...labels.map((lines) => lines.length)) * 18);
  const tiles = [d.streak.current, d.streak.longest].map((value, n) => {
    const x = PAD + n * (w + 12);
    const y = 60;
    const fg = n ? p.onSurface : p.panel;
    const number = String(value);
    const size = fitSize(number, 40, w - 150, "mono");
    const unitX = x + 80 + textWidth(number, size, "mono");
    const background = n
      ? rect(x, y, w, tileHeight, p.surface, p.outline)
      : rect(x + 3, y + 3, w, tileHeight, p.paperShadow) + rect(x, y, w, tileHeight, p.paper);
    const mark = n ? tile(ctx, "trophy", x + 16, y + 18, 40) : `<g class="stamp" style="animation-delay:.22s">${hanko(p, x + 16, y + 18, 40)}</g>`;
    return `<g class="enter" style="animation-delay:${(0.04 + n * 0.08).toFixed(2)}s">` + background + mark +
      txt(x + 72, y + 49, number, size, fg, { face: "mono" }) +
      txt(unitX, y + 48, s.days, fitSize(s.days, 14, x + w - 16 - unitX), fg) +
      labels[n].map((line, i) => txt(x + 72, y + 70 + 18 * i, line, 14, n ? p.onSurfaceVariant : fg)).join("") + `</g>`;
  });
  const h = 60 + tileHeight + 24;
  const body = panel(p, W, h) + sectionTitle(ctx, s.title, "local_fire_department") + tiles.join("");
  return svg(W, h, body, s.title, c.motion);
}

function socialLabel(icons: Icons, item: Social) {
  if (item.icon.startsWith("brand:")) {
    const brand = icons.brand[item.icon.slice(6)];
    if (brand) return brand.t;
  }
  try {
    return new URL(item.url).hostname.replace(/^www\./, "");
  } catch {
    return item.url;
  }
}

interface Piece {
  body: string;
  w: number;
  h: number;
  title: string;
}

function socialPiece({ c, p, i }: Ctx, item: Social): Piece {
  const title = socialLabel(i, item);
  const filled = c.socials.fill === "filled";
  const fg = filled ? p.onPrimary : p.onSurface;
  const bg = filled ? p.primary : p.chip;
  if (c.socials.variant === "icon") {
    return { title, w: 40, h: 40, body: rect(.5, .5, 39, 39, bg, p.outline) + icon(i, item.icon, 10, 10, 20, fg) };
  }
  const [body, w] = chip(i, p, 0, 6, title, { glyph: item.icon, fg, bg, maxWidth: INNER });
  const outline = c.socials.fill === "outlined" ? rect(.5, 6.5, w - 1, 27, "none", p.outline) : "";
  return { title, w, h: 40, body: body + outline };
}

function buttonPiece({ p, i }: Ctx, btn: LinkButton): Piece {
  const filled = btn.style === "filled";
  const [body, w] = chip(i, p, 0, 6, btn.label, {
    glyph: btn.icon, fg: filled ? p.onPrimary : p.onSurface, bg: filled ? p.primary : p.chip, maxWidth: INNER,
  });
  return { title: btn.label, w, h: 40, body };
}

function row({ c, p }: Ctx, prefix: string, pieces: Piece[], card: boolean) {
  const files: Record<string, string> = {};
  const inner = pieces.reduce((width, piece) => width + piece.w + GAP, 0);
  if (!pieces.length || !card || inner > INNER) {
    pieces.forEach(({ w, h, body, title }, n) => (files[`${prefix}-${n + 1}`] = svg(w, h,
      `<g class="pop" style="animation-delay:${(n * 0.06).toFixed(2)}s">${body}</g>`, title, c.motion)));
    return files;
  }
  const h = 56;
  const cap = (W - inner) / 2;
  files[`${prefix}-l`] = svg(cap, h, rect(0, 0, cap + 3, h, p.panel), "", false);
  files[`${prefix}-r`] = svg(cap, h, rect(-3, 0, cap + 3, h, p.panel), "", false);
  pieces.forEach(({ w, body, title }, n) => {
    files[`${prefix}-${n + 1}`] = svg(w + GAP, h, rect(0, 0, w + GAP, h, p.panel, undefined, 0) +
      `<g transform="translate(${GAP / 2} 8)"><g class="pop" style="animation-delay:${(n * 0.06).toFixed(2)}s">${body}</g></g>`, title, c.motion);
  });
  return files;
}

export function socials(ctx: Ctx) {
  return row(ctx, "social", ctx.c.socials.items.map((s) => socialPiece(ctx, s)), !!ctx.c.socials.card);
}

export function buttons(ctx: Ctx) {
  return row(ctx, "button", ctx.c.buttons.items.map((b) => buttonPiece(ctx, b)), !!ctx.c.buttons.card);
}

export function wave({ c, p }: Ctx) {
  return svg(W, 24, seigaiha(W, 24, p), "Divider", c.motion);
}

export function credit({ p, i }: Ctx) {
  const label = "Made with Expressive Profile";
  const [body, w] = chip(i, p, 0, 0, label, { bg: p.panel, fg: p.onSurfaceVariant });
  return svg(w, 28, `<g class="fade" style="animation-delay:.2s">${body}</g>`, label, false);
}
