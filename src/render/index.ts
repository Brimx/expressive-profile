import { about, AUTO_ICONS, buttons, card, credit, hero, isFeatured, projectList, projectView, REPO_URL, sharedProjectHeight, socials, stack, stats, streak, W, wave } from "./blocks";
import { esc } from "./kit";
import { palette } from "./palette";
import type { BlockId, Config, Data, Icons, Lang } from "./types";

export * from "./types";
export { palette } from "./palette";
export { REPO_URL, SITE_URL } from "./blocks";

export const BLOCKS: BlockId[] = ["hero", "socials", "about", "stack", "projects", "stats", "streak", "wave", "buttons"];

// Defaults
export function defaults(login: string, lang: Lang): Config {
  const ru = lang === "ru";
  return {
    version: 1,
    login,
    seed: "#4F8BFF",
    scheme: "sala",
    motion: true,
    iconFill: true,
    order: [...BLOCKS],
    hidden: [],
    hero: {
      greeting: ru ? "Привет, я" : "Hi, I'm",
      name: "",
      subtitle: ru ? "Делаю интерфейсы и небольшие полезные утилиты." : "I build interfaces and small useful tools.",
      typing: true,
      avatarShape: "disc",
      chips: [
        { icon: "location_on", label: ru ? "Земля" : "Earth" },
        { icon: "code", label: "TypeScript · Python" },
      ],
    },
    about: {
      title: ru ? "Обо мне" : "About me",
      items: [
        { icon: "person", label: ru ? "Разработчик и дизайнер" : "Developer and designer" },
        { icon: "code", label: ru ? "В основном фронтенд" : "Mostly frontend" },
        { icon: "palette", label: ru ? "Люблю дизайн интерфейсов" : "Into interface design" },
      ],
    },
    stack: {
      title: ru ? "Стек" : "Tech stack",
      groups: [
        { title: "Main", items: [{ icon: "brand:typescript", label: "TypeScript" }, { icon: "brand:react", label: "React" }, { icon: "brand:python", label: "Python" }] },
        { title: "Tools", items: [{ icon: "brand:git", label: "Git" }, { icon: "brand:figma", label: "Figma" }, { icon: "brand:githubactions", label: "GitHub Actions" }] },
      ],
    },
    projects: {
      source: "pinned",
      repos: [],
      overrides: {},
      empty: ru ? "Описания пока нет." : "No description yet.",
      fork: "Fork",
    },
    stats: {
      title: ru ? "Активность на GitHub" : "GitHub activity",
      stars: ru ? "Звёзд получено" : "Stars earned",
      contributions: ru ? "Вкладов за год" : "Contributions this year",
      repos: ru ? "Публичных репо" : "Public repos",
      followers: ru ? "Подписчиков" : "Followers",
      calendar: ru ? "Последние 21 день" : "Last 21 days",
      weekdays: ru ? "ВПВСЧПС" : "SMTWTFS",
      languages: ru ? "Языки в моих репозиториях" : "Languages across my repositories",
      showLanguages: true,
    },
    streak: {
      title: ru ? "Серия" : "Streak",
      current: ru ? "Текущая серия" : "Current streak",
      longest: ru ? "Рекорд за год" : "Longest this year",
      days: ru ? "дн." : "days",
    },
    socials: {
      items: [
        { icon: "brand:telegram", url: "https://t.me/" },
        { icon: "brand:discord", url: "https://discord.com/" },
        { icon: "brand:x", url: "https://x.com/" },
      ],
      variant: "chip",
      fill: "tonal",
      card: true,
    },
    buttons: {
      items: [
        { icon: "language", label: ru ? "Мой сайт" : "My website", url: "https://example.com", style: "filled" },
        { icon: "book_2", label: ru ? "Все репозитории" : "All repositories", url: "", style: "tonal" },
      ],
    },
  };
}

// Streak
export function streakOf(counts: number[], todayIncluded = true) {
  let longest = 0;
  let run = 0;
  for (const c of counts) {
    run = c > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  let i = counts.length - 1;
  if (todayIncluded && i >= 0 && counts[i] === 0) i--;
  for (; i >= 0 && counts[i] > 0; i--) current++;
  return { current, longest };
}

// Files
export function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "x";
}

export function buttonUrl(c: Config, url: string) {
  return url || `https://github.com/${c.login}?tab=repositories`;
}

export function usedIcons(c: Config, d: Data) {
  const names = new Set<string>(["favorite", "code", "monitoring", "star", "commit", "book_2", "group", "arrow_outward", "person", ...AUTO_ICONS]);
  for (const x of c.hero.chips) names.add(x.icon);
  for (const x of c.about.items) names.add(x.icon);
  for (const g of c.stack.groups) for (const x of g.items) names.add(x.icon);
  for (const x of c.buttons.items) names.add(x.icon);
  for (const x of c.socials.items) names.add(x.icon);
  names.add("local_fire_department");
  names.add("trophy");
  for (const o of Object.values(c.projects.overrides)) if (o.icon) names.add(o.icon);
  for (const repo of projectList(c, d)) names.add(projectView(c, repo).icon);
  return [...names].filter(Boolean);
}

export function pickIcons(all: Icons, names: string[]): Icons {
  const out: Icons = { symbol: {}, brand: {} };
  for (const n of names) {
    if (n.startsWith("brand:")) {
      const b = all.brand[n.slice(6)];
      if (b) out.brand[n.slice(6)] = { t: b.t, d: b.d, c: b.c };
    } else {
      if (all.symbol[n]) out.symbol[n] = all.symbol[n];
      if (all.symbol[n + "#fill"]) out.symbol[n + "#fill"] = all.symbol[n + "#fill"];
    }
  }
  return out;
}

const filled = new WeakMap<Icons, Icons>();

export function withFill(icons: Icons): Icons {
  let hit = filled.get(icons);
  if (hit && Object.keys(hit.symbol).length === Object.keys(icons.symbol).length) return hit;
  const symbol = { ...icons.symbol };
  for (const [k, v] of Object.entries(icons.symbol)) if (k.endsWith("#fill")) symbol[k.slice(0, -5)] = v;
  hit = { brand: icons.brand, symbol };
  filled.set(icons, hit);
  return hit;
}

export function render(c: Config, d: Data, all: Icons, avatar: string | null) {
  const icons = c.iconFill === false ? all : withFill(all);
  const files: Record<string, string> = {};
  const repos = projectList(c, d);
  const ctx = { c, d, p: palette(c.seed, "sala", true), i: icons };
  const put = (name: string, svg: string) => (files[`assets/${name}.svg`] = svg);
  put("hero", hero(ctx, avatar));
  put("about", about(ctx));
  put("stack", stack(ctx));
  put("stats", stats(ctx));
  put("wave", wave(ctx));
  put("streak", streak(ctx));
  for (const [name, svg] of Object.entries(socials(ctx))) put(name, svg);
  for (const [name, svg] of Object.entries(buttons(ctx))) put(name, svg);
  put("credit", credit(ctx));
  const gridHeight = sharedProjectHeight(c, repos);
  for (const repo of repos) put(`project-${slug(repo.name)}`, card(ctx, repo, gridHeight));
  return files;
}

// Readme
function linkRow(files: Record<string, string>, prefix: string, links: { url: string; alt: string }[], sep: string) {
  const width = (name: string) => Number(/width="([\d.]+)"/.exec(files[`assets/${name}.svg`] ?? "")?.[1] ?? 0);
  if (files[`assets/${prefix}-l.svg`]) {
    const pct = (name: string) => `${(Math.floor((width(name) / W) * 100000) / 1000).toFixed(3)}%`;
    return (
      image(`${prefix}-l`, "", pct(`${prefix}-l`)) +
      links.map((l, n) => `<a href="${esc(l.url)}">${image(`${prefix}-${n + 1}`, l.alt, pct(`${prefix}-${n + 1}`))}</a>`).join("") +
      image(`${prefix}-r`, "", pct(`${prefix}-r`))
    );
  }
  return links.map((l, n) => `<a href="${esc(l.url)}">${image(`${prefix}-${n + 1}`, l.alt, String(width(`${prefix}-${n + 1}`)))}</a>`).join(sep);
}

function image(name: string, alt: string, width?: string) {
  const src = `assets/${name}.svg`;
  return `<picture><source srcset="${src}"><img src="${src}"${width ? ` width="${width}"` : ""} alt="${esc(alt)}"></picture>`;
}

function file(path: string, alt: string, width?: string) {
  return `<img src="${esc(path)}"${width ? ` width="${width}"` : ""} alt="${esc(alt)}">`;
}

export function readme(c: Config, d: Data, files: Record<string, string>) {
  const repos = projectList(c, d);
  const parts: string[] = [];
  for (const id of c.order) {
    if (c.hidden.includes(id)) continue;
    if (id === "hero") parts.push(image("hero", `${c.hero.greeting} ${c.hero.name || c.login}`.trim(), "100%"));
    if (id === "about" || id === "stack" || id === "stats" || id === "streak") parts.push(image(id, c[id].title, "100%"));
    if (id === "wave") parts.push(image("wave", "", "100%"));
    if (id === "socials" && c.socials.items.length) {
      const links = c.socials.items.map((s) => ({ url: s.url, alt: s.icon.replace("brand:", "") }));
      parts.push(linkRow(files, "social", links, " &nbsp; "));
    }
    if (id === "projects") {
      const projectLink = (r: (typeof repos)[number], width: string) =>
        `<a href="${esc(r.url)}">${image(`project-${slug(r.name)}`, r.name, width)}</a>`;
      const featured = repos[0] && isFeatured(c, repos[0]);
      if (featured) {
        parts.push(projectLink(repos[0], "100%"));
        if (c.projects.featuredImage) {
          parts.push(`<a href="${esc(repos[0].url)}">${file(c.projects.featuredImage, `${repos[0].name} screenshot`, "100%")}</a>`);
        }
      }
      const cards = repos.slice(featured ? 1 : 0).map((r) => projectLink(r, "49%"));
      for (let n = 0; n < cards.length; n += 2) parts.push(cards.slice(n, n + 2).join(" "));
    }
    if (id === "buttons" && c.buttons.items.length) {
      const links = c.buttons.items.map((b) => ({ url: buttonUrl(c, b.url), alt: b.label }));
      parts.push(linkRow(files, "button", links, " &nbsp; "));
    }
  }
  parts.push(`<a href="${REPO_URL}">${image("credit", "Made with Expressive Profile", "27%")}</a>`);
  return '<div align="center">\n\n' + parts.join("\n\n") + "\n\n</div>\n";
}
