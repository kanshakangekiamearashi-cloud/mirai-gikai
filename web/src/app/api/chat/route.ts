import { NextResponse } from "next/server";

/**
 * 県版試作ではAIチャットは無効（Geminiキー未設定）。
 * 認証・利用量記録・telemetryは本実装時に事前生成ダイジェスト方式で付ける。
 */
export async function POST() {
  return NextResponse.json(
    { error: "AIチャットは準備中です" },
    { status: 503 }
  );
}
