import { notFound } from "next/navigation";

/**
 * 呉市版では使っていないルート（AIインタビュー／レポート／プレビュー系）。
 * Supabase等の重い依存を読み込んで500にならないよう、即404にする。
 * 機能を有効化する場合は git 履歴から元の実装を戻すこと。
 */
export default function DisabledRoutePage() {
  notFound();
}
