import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";

export function Hero() {
  return (
    <div className="relative w-full bg-gradient-to-b from-primary to-primary-accent text-white">
      <Container>
        <div className="flex min-h-[46vh] flex-col justify-center py-16">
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
        </div>
      </Container>

      {/* スクロールインジケーター */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce-gentle">
        <div className="w-[1px] h-[34px] bg-white"></div>
        <p className="mt-2 font-lexend text-[10px] leading-[20px] text-white">
          Scroll
        </p>
      </div>
    </div>
  );
}
