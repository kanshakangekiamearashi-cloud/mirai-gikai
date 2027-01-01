// みらい議会＠広島県 push前ゲート（自動更新の安全網）
// 使い方: リポジトリルートで `node scripts/ken-preflight.mjs`
// 全部緑のときだけ push すること。1つでも赤ければ終了コード1で止まる。
// GitHub Actions（code_check.yml）は push 後・デプロイと並行に走るため、
// 「壊れた版を公開しない」担保はこの push 前検査が担う。
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

function run(label, command, env = {}) {
  console.log(`\n== ${label}: ${command}`);
  execSync(command, {
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
}

// 1. seed データの健全性（件数ゼロ・ID重複を弾く）
console.log("== seed sanity: web/src/lib/data/hiroshima-ken-seed.json");
const seed = JSON.parse(
  readFileSync("web/src/lib/data/hiroshima-ken-seed.json", "utf8"),
);
const counts = {
  bills: seed.bills.length,
  questions: seed.question_items.length,
  members: seed.members.length,
  sources: seed.sources.length,
  sessions: seed.sessions.length,
};
console.log("seed counts", counts);
for (const [key, value] of Object.entries(counts)) {
  if (!value) {
    console.error(`empty: ${key}`);
    process.exit(1);
  }
}
const billIds = new Set(seed.bills.map((b) => b.id ?? b.slug));
if (billIds.size !== seed.bills.length) {
  console.error("duplicate bill ids");
  process.exit(1);
}
const sourceIds = new Set(seed.sources.map((s) => s.source_key ?? s.id));
if (sourceIds.size !== seed.sources.length) {
  console.error("duplicate source ids");
  process.exit(1);
}

// 1b. 議案カード画像（個別画像が無い議案は分野共通画像で公開してよい。
// 分野共通13枚と manifest 掲載分の実在だけを必須にする）
console.log("== bill images: web/src/lib/data/bill-images");
const fieldKeys = [
  "budget", "education", "health", "welfare", "peace", "disaster",
  "town", "infra", "environment", "industry", "community", "digital",
  "admin",
];
for (const key of fieldKeys) {
  const path = `web/src/lib/data/bill-images/field-${key}.b64`;
  if (!existsSync(path)) {
    console.error(`missing field image: ${path}`);
    process.exit(1);
  }
}
const manifest = readFileSync(
  "web/src/lib/data/bill-image-manifest.ts",
  "utf8",
);
const imageSlugs = [...manifest.matchAll(/"([a-z]+-\d+)"/g)].map((m) => m[1]);
for (const slug of imageSlugs) {
  const path = `web/src/lib/data/bill-images/${slug}.b64`;
  if (!existsSync(path)) {
    console.error(`missing bill image: ${path}`);
    process.exit(1);
  }
}
console.log(
  `bill images: individual ${imageSlugs.length} / bills ${seed.bills.length} (rest use field images)`,
);

const dummyEnv = {
  NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "dummy-anon-key-for-build-check",
};

// 2. 依存関係（lockfile固定）
run("install", "pnpm install --frozen-lockfile");
// 3. lint・型・テスト
// 全ツリー lint（pnpm run lint）は admin 等の既存指摘で元から赤く、
// web/src 全体 format も既存の未整形ファイルで赤いため、
// gate では今回の変更ファイルの format・lint を必須にする。
{
  const changed = execSync(
    "git diff --name-only HEAD~1 HEAD; git diff --name-only HEAD; git ls-files --others --exclude-standard",
    { encoding: "utf8" },
  )
    .split("\n")
    .filter((f) => /\.(ts|tsx)$/.test(f) && existsSync(f));
  const unique = [...new Set(changed)];
  if (unique.length) {
    const list = unique.map((f) => JSON.stringify(f)).join(" ");
    run(`format (changed ${unique.length} files)`, `pnpm exec biome format ${list}`);
    run(`lint (changed ${unique.length} files)`, `pnpm exec biome lint ${list}`);
  }
}
// 型も web のみ必須（packages/seed 等の既存エラーは広島県版の公開物に含まれない）
run("typecheck (web)", "pnpm --filter web run typecheck");
run("test", "pnpm --filter web run test");
// 4. 本番と同じ Workers 向けビルド（OpenNext変換まで）
run(
  "opennext build",
  "pnpm --filter web exec opennextjs-cloudflare build",
  dummyEnv,
);

console.log("\npreflight OK: push してよい状態です");
