import {
  KenNav,
  kenMetadata,
  PrototypeBadge,
} from "@/components/hiroshima-ken";
import { KenSearch } from "@/components/ken-search";
import { Container } from "@/components/layouts/container";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";

/**
 * 統合検索。インデックスは /api/search-index の静的JSONを
 * 検索入力時に取得する（ページHTMLに全件を埋め込まない）。
 */
export const metadata = kenMetadata(
  "検索",
  "令和8年2月・6月・9月・12月定例会の議案166件、代表・一般質問334項目、議員63人から探せる検索です。",
  "/search"
);

export default async function SearchPage() {
  const difficulty = await getDifficultyLevel();
  return (
    <Container className="pb-16 pt-28 md:pt-6">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">検索</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        令和8年2月・6月・9月・12月定例会の収録データから探します（全563件）。答弁要旨の出典区分（県議会だより、録画字幕由来、正式会議録、通告のみ）は結果にも表示します。
      </p>
      <KenSearch difficulty={difficulty} />
      <KenNav current="search" />
    </Container>
  );
}
