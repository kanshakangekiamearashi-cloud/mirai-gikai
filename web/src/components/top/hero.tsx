import Image from "next/image";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";

export function Hero() {
  return (
    <div className="relative w-full h-[80vh] min-h-[400px] md:h-[70vh]">
      <Image
        src="/images/kure-port.jpg"
        alt="呉港と艦船、瀬戸内海"
        fill
        priority
        className="object-cover"
        sizes="100vw"
        quality={85}
      />
      {/* 白ベール55%（サンプル1、ユーザー選択） */}
      <div aria-hidden="true" className="absolute inset-0 bg-white/55" />
      <div className="absolute bottom-[30vh] left-0 right-0 py-4">
        <Container>
          <h1 className="kure-hero-title font-bold text-[19px] sm:text-xl md:text-2xl leading-[1.55]">
            <span className="inline-block">いま{siteConfig.councilName}で</span>
            <span className="inline-block">議論されていること</span>
            <br />
            <span className="inline-block">やさしい言葉で説明します</span>
          </h1>
          <p className="mt-2 font-lexend text-xs">
            {/* 表示したい場合は `powered by ${siteConfig.operator.name}` とかで*/}
            {siteConfig.features.showTeamMiraiSection
              ? "powered by Team Mirai & AI"
              : ""}
          </p>
        </Container>
      </div>

      <p className="kure-hero-credit absolute bottom-2 left-2 right-2 sm:left-auto sm:max-w-md rounded bg-white/70 px-1.5 py-0.5 text-[11px] leading-snug text-black/70">
        写真: redlegsfan21 /{" "}
        <a
          href="https://commons.wikimedia.org/wiki/File:Kure_Port_(14054928336).jpg"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Wikimedia Commons「File:Kure Port (14054928336).jpg」
        </a>{" "}
        <a
          href="https://creativecommons.org/licenses/by-sa/2.0/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          CC BY-SA 2.0
        </a>
      </p>
      {/* スクロールインジケーター */}
      <div className="absolute bottom-44 sm:bottom-28 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce-gentle">
        <div className="w-[1px] h-[34px] bg-black"></div>
        <p className="mt-2 font-lexend text-[10px] leading-[20px] text-black">
          Scroll
        </p>
      </div>
    </div>
  );
}
