import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";

/**
 * ヒーロー画像（厳島神社）。
 * Wikimedia Commons「File:厳島神社その2満潮 - panoramio.jpg」
 * （作者 sk01、CC BY-SA 3.0）。
 *
 * 自前配信（public/ への同梱）は push-files がバイナリ不可のため未実施。
 * 代わりに Commons のサムネイルを直接 srcSet で出し分ける。
 * 以前は Special:FilePath?width=1600 が 1920px・約715KB を返していたが、
 * スマホでは 960px・約191KB、最大でも 1280px・約336KB で済む。
 * 次回 git push できる機会に web/public/images/ へ 960/1280px 版を
 * 同梱し、srcSet をローカルパスへ差し替える（クレジット表示は維持）。
 */
const HERO_FILE =
  "%E5%8E%B3%E5%B3%B6%E7%A5%9E%E7%A4%BE%E3%81%9D%E3%81%AE2%E6%BA%80%E6%BD%AE_-_panoramio.jpg";
const HERO_THUMB_BASE = `https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/${HERO_FILE}`;
const HERO_SRC_SET = [500, 960, 1280]
  .map((w) => `${HERO_THUMB_BASE}/${w}px-${HERO_FILE} ${w}w`)
  .join(", ");

export function Hero() {
  return (
    <div className="relative w-full h-[80vh] min-h-[400px] md:h-[70vh]">
      {/* next/image は unoptimized 設定で srcSet を作れないため素の img を使う */}
      {/* biome-ignore lint/performance/noImgElement: srcSet出し分けのため */}
      <img
        src={`${HERO_THUMB_BASE}/960px-${HERO_FILE}`}
        srcSet={HERO_SRC_SET}
        sizes="100vw"
        alt="厳島神社の大鳥居と瀬戸内海"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute bottom-[30vh] left-0 right-0 py-4">
        <Container>
          <p className="font-bold text-xl md:text-2xl leading-relaxed">
            いま{siteConfig.councilName}で議論されていること <br />
            やさしい言葉で説明します
          </p>
          <p className="mt-2 font-lexend text-xs">
            {/* 表示したい場合は `powered by ${siteConfig.operator.name}` とかで*/}
            {siteConfig.features.showTeamMiraiSection
              ? "powered by Team Mirai & AI"
              : ""}
          </p>
        </Container>
      </div>

      <p className="absolute bottom-2 right-2 max-w-[calc(100%-1rem)] rounded bg-white/85 px-2 py-1 text-[13px] leading-snug text-black/80">
        写真: sk01（
        <a
          href="https://commons.wikimedia.org/wiki/File:%E5%8E%B3%E5%B3%B6%E7%A5%9E%E7%A4%BE%E3%81%9D%E3%81%AE2%E6%BA%80%E6%BD%AE_-_panoramio.jpg"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Wikimedia Commons
        </a>
        ）{" "}
        <a
          href="https://creativecommons.org/licenses/by-sa/3.0/deed.ja"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          CC BY-SA 3.0
        </a>
      </p>
      {/* スクロールインジケーター */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce-gentle">
        <div className="w-[1px] h-[34px] bg-black"></div>
        <p className="mt-2 font-lexend text-[10px] leading-[20px] text-black">
          Scroll
        </p>
      </div>
    </div>
  );
}
