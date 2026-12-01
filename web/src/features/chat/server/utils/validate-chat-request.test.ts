import { describe, expect, it } from "vitest";
import {
  CHAT_REQUEST_LIMITS,
  isChatBodySizeWithinLimit,
  validateChatRequestBody,
} from "./validate-chat-request";

function userMessage(text: string, metadata?: Record<string, unknown>) {
  return {
    id: "msg-1",
    role: "user" as const,
    parts: [{ type: "text", text }],
    ...(metadata ? { metadata } : {}),
  };
}

describe("validateChatRequestBody", () => {
  it("通常の質問（メタデータ付き）を通す", () => {
    const result = validateChatRequestBody({
      messages: [
        userMessage("市長は誰ですか", {
          difficultyLevel: "normal",
          sessionId: "session-1",
          pageContext: { type: "home", bills: [] },
        }),
      ],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.messages).toHaveLength(1);
      // メタデータの中身が保持されていること
      expect(result.messages[0]?.metadata?.sessionId).toBe("session-1");
    }
  });

  it("会話履歴（user/assistant の往復）を通す", () => {
    const result = validateChatRequestBody({
      messages: [
        userMessage("質問1"),
        {
          id: "msg-2",
          role: "assistant",
          parts: [{ type: "text", text: "回答1" }],
        },
        userMessage("質問2"),
      ],
    });
    expect(result.ok).toBe(true);
  });

  it("ツールパートなど text 以外のパートを含むメッセージを通す", () => {
    const result = validateChatRequestBody({
      messages: [
        {
          id: "msg-1",
          role: "assistant",
          parts: [
            {
              type: "tool-suggest_interview",
              toolCallId: "t1",
              state: "output-available",
            },
            { type: "text", text: "回答です" },
          ],
        },
        userMessage("ありがとう"),
      ],
    });
    expect(result.ok).toBe(true);
  });

  it("ボディがオブジェクトでない場合は 400", () => {
    const result = validateChatRequestBody("not-an-object");
    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("messages が無い場合は 400", () => {
    const result = validateChatRequestBody({});
    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("messages が空配列の場合は 400", () => {
    const result = validateChatRequestBody({ messages: [] });
    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("role が不正な場合は 400", () => {
    const result = validateChatRequestBody({
      messages: [{ id: "m", role: "admin", parts: [] }],
    });
    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("parts が配列でない場合は 400", () => {
    const result = validateChatRequestBody({
      messages: [{ id: "m", role: "user", parts: "text" }],
    });
    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("text パートの text が文字列でない場合は 400", () => {
    const result = validateChatRequestBody({
      messages: [
        { id: "m", role: "user", parts: [{ type: "text", text: 123 }] },
      ],
    });
    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("メッセージ件数が上限を超えたら 400", () => {
    const messages = Array.from(
      { length: CHAT_REQUEST_LIMITS.maxMessages + 1 },
      (_, i) => userMessage(`質問${i}`)
    );
    const result = validateChatRequestBody({ messages });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.message).toContain("会話が長くなりました");
    }
  });

  it("メッセージ件数が上限ちょうどなら通す", () => {
    const messages = Array.from(
      { length: CHAT_REQUEST_LIMITS.maxMessages },
      (_, i) => userMessage(`質問${i}`)
    );
    const result = validateChatRequestBody({ messages });
    expect(result.ok).toBe(true);
  });

  it("1メッセージの文字数が上限を超えたら 400", () => {
    const longText = "あ".repeat(
      CHAT_REQUEST_LIMITS.maxTextCharsPerMessage + 1
    );
    const result = validateChatRequestBody({
      messages: [userMessage(longText)],
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.message).toContain("長すぎます");
    }
  });

  it("1メッセージの文字数が上限ちょうどなら通す", () => {
    const longText = "あ".repeat(CHAT_REQUEST_LIMITS.maxTextCharsPerMessage);
    const result = validateChatRequestBody({
      messages: [userMessage(longText)],
    });
    expect(result.ok).toBe(true);
  });

  it("合計文字数が上限を超えたら 400", () => {
    const perMessage = "あ".repeat(CHAT_REQUEST_LIMITS.maxTextCharsPerMessage);
    const count =
      Math.floor(
        CHAT_REQUEST_LIMITS.maxTotalTextChars /
          CHAT_REQUEST_LIMITS.maxTextCharsPerMessage
      ) + 1;
    const messages = Array.from({ length: count }, () =>
      userMessage(perMessage)
    );
    const result = validateChatRequestBody({ messages });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.message).toContain("会話全体が長くなりました");
    }
  });

  it("パート数が上限を超えたら 400", () => {
    const parts = Array.from(
      { length: CHAT_REQUEST_LIMITS.maxPartsPerMessage + 1 },
      () => ({ type: "text", text: "あ" })
    );
    const result = validateChatRequestBody({
      messages: [{ id: "m", role: "user", parts }],
    });
    expect(result).toMatchObject({ ok: false, status: 400 });
  });
});

describe("isChatBodySizeWithinLimit", () => {
  it("上限以内なら true", () => {
    expect(isChatBodySizeWithinLimit(CHAT_REQUEST_LIMITS.maxBodyBytes)).toBe(
      true
    );
  });

  it("上限を超えたら false", () => {
    expect(
      isChatBodySizeWithinLimit(CHAT_REQUEST_LIMITS.maxBodyBytes + 1)
    ).toBe(false);
  });
});
