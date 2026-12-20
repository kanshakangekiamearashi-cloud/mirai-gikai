import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DevSidebar } from "./_components/dev-sidebar";

export const metadata: Metadata = {
  title: "Component Gallery | Dev Preview",
  robots: { index: false, follow: false },
};

export default function DevLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  // 開発用ギャラリーは本番公開しない
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }
  return (
    <div className="flex min-h-dvh">
      <DevSidebar />
      <div className="flex-1 p-4 md:p-8 overflow-y-auto">{children}</div>
    </div>
  );
}
