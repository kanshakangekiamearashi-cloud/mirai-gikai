import type { ReactNode } from "react";
import { Header } from "@/components/header";
import { KenChat } from "@/components/ken-chat";
import { Footer } from "@/components/layouts/footer/footer";
import { MainLayout } from "@/components/layouts/main-layout";
import { RubyfulInitializer } from "@/lib/rubyful";

export default function MainGroupLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <>
      <RubyfulInitializer />
      <MainLayout>
        <Header />
        <main className="min-h-dvh bg-mirai-surface pt-24 md:min-h-[calc(100dvh-96px)]">
          {children}
        </main>
        <Footer />
      </MainLayout>
      <KenChat />
    </>
  );
}
