"use client";

import { useEffect } from "react";

/**
 * クライアントエラーの最小監視。
 * window の error / unhandledrejection を /api/client-error へ送り、
 * サーバー側で構造化ログ（Workers Logs）に出す。
 * 送るのは種別・短く切り取ったメッセージ・パス名だけ。
 * クエリ文字列・入力内容・個人情報は送らない。1回の表示で最大5件まで。
 */
const MAX_REPORTS_PER_PAGE = 5;

export function ClientErrorReporter() {
  useEffect(() => {
    let sent = 0;
    const report = (type: string, message: string) => {
      if (sent >= MAX_REPORTS_PER_PAGE) return;
      sent += 1;
      const body = JSON.stringify({
        type,
        message: message.slice(0, 300),
        path: window.location.pathname.slice(0, 200),
      });
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon(
            "/api/client-error",
            new Blob([body], { type: "application/json" })
          );
        } else {
          void fetch("/api/client-error", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body,
            keepalive: true,
          }).catch(() => {});
        }
      } catch {
        // 監視自体の失敗でページを壊さない
      }
    };
    const onError = (event: ErrorEvent) => {
      report("error", event.message || "unknown error");
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      report(
        "unhandledrejection",
        reason instanceof Error ? reason.message : String(reason ?? "unknown")
      );
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
