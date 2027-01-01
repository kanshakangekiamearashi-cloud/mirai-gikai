// 議案カード画像（WebP）の復元。
// 画像は base64 テキスト（web/src/lib/data/bill-images/*.b64）でリポジトリに
// 置き、ビルド時に web/public/images/bills/*.webp へ復元する。
// 新しい議案は分野共通画像（field-*.webp）で公開し、個別画像は後付けする。
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export function restoreBillImages(webDir) {
  const srcDir = join(webDir, "src/lib/data/bill-images");
  if (!existsSync(srcDir)) return 0;
  const outDir = join(webDir, "public/images/bills");
  mkdirSync(outDir, { recursive: true });
  let count = 0;
  for (const name of readdirSync(srcDir)) {
    if (!name.endsWith(".b64")) continue;
    const slug = name.slice(0, -4);
    const b64 = readFileSync(join(srcDir, name), "utf8").trim();
    writeFileSync(join(outDir, `${slug}.webp`), Buffer.from(b64, "base64"));
    count += 1;
  }
  return count;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const count = restoreBillImages(join(root, "web"));
  console.log(`bill images restored: ${count}`);
}
