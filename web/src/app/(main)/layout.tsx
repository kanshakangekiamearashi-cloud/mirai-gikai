import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/layouts/footer/footer";
import { MainLayout } from "@/components/layouts/main-layout";
import { siteConfig } from "@/config/site.config";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { KureChatBar } from "@/features/chat/client/components/kure-chat-bar";
import { RubyfulInitializer } from "@/lib/rubyful";

export default async function MainGroupLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const currentDifficulty = await getDifficultyLevel();
  return (
    <>
      <RubyfulInitializer />
      <MainLayout>
        <Header />
        <main className="min-h-dvh md:min-h-[calc(100dvh-96px)] bg-mirai-surface">
          {children}
        </main>
        <Footer />
      </MainLayout>
      {/* 呉市独自ページのチャットバー（トップ/議案詳細は自前チャットのため対象外） */}
      {siteConfig.features.aiChat && (
        <KureChatBar currentDifficulty={currentDifficulty} />
      )}
    </>
  );
}
