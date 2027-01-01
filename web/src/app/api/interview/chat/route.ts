import { NextResponse } from "next/server";

/**
 * 呉市版では使っていないAPI（AIインタビュー／再検証／レポートOGP系）。
 * Supabase等の重い依存を読み込んで500にならないよう、即404を返す。
 * 機能を有効化する場合は git 履歴から元の実装を戻すこと。
 */
function notFoundResponse() {
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export const GET = notFoundResponse;
export const POST = notFoundResponse;
export const PUT = notFoundResponse;
export const PATCH = notFoundResponse;
export const DELETE = notFoundResponse;
