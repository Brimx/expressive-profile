import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import core from "../render/core-icons.json";
import { readme, render, streakOf, type Config, type Data, type Day, type Icons, type Repo } from "../render";

const NOISE = new Set(["Inno Setup", "Batchfile", "PowerShell", "VBScript", "Shell", "Makefile", "Dockerfile"]);
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";

async function graphql<T>(query: string, variables: object = {}): Promise<T> {
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "User-Agent": "expressive-profile" },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}

const REPO = `name url description isFork stargazerCount primaryLanguage{name} repositoryTopics(first:10){nodes{topic{name}}}`;

interface RawRepo {
  name: string;
  url: string;
  description: string | null;
  isFork: boolean;
  stargazerCount: number;
  primaryLanguage: { name: string } | null;
  repositoryTopics: { nodes: { topic: { name: string } }[] };
  languages?: { edges: { size: number; node: { name: string } }[] };
}

function repo(n: RawRepo): Repo {
  return {
    name: n.name,
    url: n.url,
    text: (n.description || "").trim(),
    fork: n.isFork,
    stars: n.stargazerCount,
    language: n.primaryLanguage?.name ?? null,
    topics: n.repositoryTopics.nodes.map((t) => t.topic.name),
  };
}

function languages(nodes: RawRepo[]): [string, number][] {
  const sum: Record<string, number> = {};
  for (const r of nodes) {
    if (r.isFork) continue;
    for (const e of r.languages?.edges ?? []) if (!NOISE.has(e.node.name)) sum[e.node.name] = (sum[e.node.name] ?? 0) + e.size;
  }
  return Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 7);
}

async function fetchData(login: string): Promise<Data> {
  const LANGS = "languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}";
  const { user } = await graphql<{ user: any }>(
    `query($login:String!){user(login:$login){
      followers{totalCount}
      repositories(ownerAffiliations:OWNER,privacy:PUBLIC,first:100,orderBy:{field:STARGAZERS,direction:DESC}){totalCount nodes{${REPO} ${LANGS}}}
      pinnedItems(first:6,types:REPOSITORY){nodes{... on Repository{${REPO}}}}
      contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount date weekday}}}}}}`,
    { login },
  );
  const nodes: RawRepo[] = user.repositories.nodes;
  let langs = languages(nodes);
  try {
    const { viewer } = await graphql<{ viewer: any }>(`{viewer{login repositories(ownerAffiliations:OWNER,first:100){nodes{isFork ${LANGS}}}}}`);
    if (viewer.login.toLowerCase() === login.toLowerCase()) langs = languages(viewer.repositories.nodes);
  } catch {}
  const today = new Date().toISOString().slice(0, 10);
  const days: (Day | null)[][] = [];
  for (const w of user.contributionsCollection.contributionCalendar.weeks.slice(-3)) {
    const row: (Day | null)[] = Array(7).fill(null);
    for (const d of w.contributionDays) row[d.weekday] = { c: d.contributionCount, day: +d.date.slice(8), today: d.date === today };
    days.push(row);
  }
  while (days.length < 3) days.unshift(Array(7).fill(null));
  const counts: number[] = user.contributionsCollection.contributionCalendar.weeks
    .flatMap((w: any) => w.contributionDays)
    .filter((d: any) => d.date <= today)
    .map((d: any) => d.contributionCount);
  return {
    stars: nodes.filter((r) => !r.isFork).reduce((a, r) => a + r.stargazerCount, 0),
    contributions: user.contributionsCollection.contributionCalendar.totalContributions,
    repos: user.repositories.totalCount,
    followers: user.followers.totalCount,
    languages: langs,
    days,
    streak: streakOf(counts),
    pins: user.pinnedItems.nodes.filter(Boolean).map(repo),
    all: nodes.map(repo),
  };
}

async function avatar(login: string) {
  try {
    const r = await fetch(`https://github.com/${encodeURIComponent(login)}.png?size=320`);
    if (!r.ok) return null;
    const type = r.headers.get("content-type") || "image/png";
    return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

// Main
async function main() {
  const config: Config = JSON.parse(readFileSync("profile.json", "utf8"));
  const icons: Icons = structuredClone(core) as Icons;
  if (existsSync(".profile/icons.json")) {
    const own: Icons = JSON.parse(readFileSync(".profile/icons.json", "utf8"));
    Object.assign(icons.symbol, own.symbol);
    Object.assign(icons.brand, own.brand);
  }
  mkdirSync(".profile", { recursive: true });
  const cacheFile = ".profile/data.json";
  const cached = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : null;
  const data = await fetchData(config.login);
  const ava = await avatar(config.login);
  const files = render(config, data, icons, ava);
  const markdown = readme(config, data, files);
  const names = Object.keys(files);
  const key = createHash("sha256").update(JSON.stringify({ data, files, markdown })).digest("hex");
  const previousReadme = existsSync("README.md") ? readFileSync("README.md", "utf8") : "";
  if (process.env.GITHUB_EVENT_NAME === "schedule" && cached?.key === key && previousReadme === markdown && names.every(existsSync)) {
    console.log("no changes");
    return;
  }
  // Only delete known generated files. Profiles may keep custom SVGs beside them.
  const generatedName = /^assets\/(?:hero|about|stack|stats|wave|streak|credit|(?:social|button)-(?:\d+|[lr])|project-[a-z0-9-]+)(?:-(?:dark|light))?\.svg$/;
  const oldNames: string[] = cached?.assets ?? [];
  for (const [, path] of previousReadme.matchAll(/src(?:set)?="(assets\/[^"]+)"/g)) oldNames.push(path);
  if (!cached?.assets && existsSync("assets")) {
    const legacy = readdirSync("assets").filter((name) => /-(?:dark|light)\.svg$/.test(name));
    oldNames.push(...legacy.map((name) => `assets/${name}`));
  }
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
  writeFileSync("README.md", markdown);
  for (const path of new Set(oldNames)) {
    if (!Object.hasOwn(files, path) && generatedName.test(path)) rmSync(path, { force: true });
  }
  writeFileSync(cacheFile, JSON.stringify({ key, assets: names, ...data }, null, 1));
  console.log("done");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
