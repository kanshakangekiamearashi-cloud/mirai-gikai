import type { UIMessage } from "ai";
import { z } from "zod";
import type { ChatMessageMetadata } from "../services/handle-chat-request";

/**
 * チャットAPIのリクエスト上限。
 *
 * 根拠（通常利用の実態）:
 * - 1件の質問は通常数百字以内。長押し選択の質問でも、選択テキスト＋
 *   定型文で数千字規模が上限の想定
 * - AIの回答は収録データの要約中心で、1件あたり数千字以内
 * - 会話はページ単位で、履歴全体でも数十件を超えることは通常ない
 * これらに対して十分な余裕を持たせ、通常利用を妨げない範囲で
 * 異常に大きい入力だけを止める値にしている。
 */
export const CHAT_REQUEST_LIMITS = {
  /** リクエストボディ全体のバイト数（履歴のメタデータJSONを含む実リクエストでも収まる水準） */
  maxBodyBytes: 1_000_000,
  /** 会話履歴のメッセージ件数 */
  maxMessages: 50,
  /** 1メッセージあたりのパート数 */
  maxPartsPerMessage: 32,
  /** 1メッセージあたりのテキスト文字数（議案ページの節単位の長文選択でも不足しない水準） */
  maxTextCharsPerMessage: 10_000,
  /** 全メッセージ合計のテキスト文字数 */
  maxTotalTextChars: 100_000,
} as const;

const FORMAT_ERROR_MESSAGE =
  "リクエストの形式が正しくありません。ページを再読み込みして、もう一度お試しください。";
const TOO_MANY_MESSAGES_MESSAGE =
  "会話が長くなりました。ページを再読み込みして、新しい会話でもう一度お試しください。";
const MESSAGE_TOO_LONG_MESSAGE =
  "1つの質問が長すぎます。短く分けてお試しください。";
const TOTAL_TOO_LONG_MESSAGE =
  "会話全体が長くなりました。ページを再読み込みして、新しい会話でもう一度お試しください。";
export const CHAT_BODY_TOO_LARGE_MESSAGE =
  "送信データが大きすぎます。短く分けてお試しください。";
export const CHAT_BODY_INVALID_JSON_MESSAGE = FORMAT_ERROR_MESSAGE;

/**
 * UIMessage の構造検証スキーマ。
 * パートやメタデータの中身は用途が広いため、未知のキーは保持し
 * （looseObject）、構造として必要な最小限だけを検証する。
 * テキストパートの text は文字列であることを保証する（文字数集計のため）。
 */
const chatMessagePartSchema = z.looseObject({
  type: z.string().min(1),
  text: z.string().optional(),
});

const chatMessageSchema = z.looseObject({
  id: z.string().optional(),
  role: z.enum(["user", "assistant", "system"]),
  parts: z.array(chatMessagePartSchema),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const chatRequestBodySchema = z.object({
  messages: z.array(chatMessageSchema),
});

export type ChatRequestValidationResult =
  | { ok: true; messages: UIMessage<ChatMessageMetadata>[] }
  | { ok: false; status: number; message: string };

function countTextChars(parts: { type: string; text?: string }[]): number {
  let total = 0;
  for (const part of parts) {
    if (part.type === "text" && typeof part.text === "string") {
      total += part.text.length;
    }
  }
  return total;
}

/**
 * チャットAPIのリクエストボディ（JSONパース済み）を検証する。
 * スキーマ検証に加え、件数・文字数の上限を純粋関数として判定する。
 */
export function validateChatRequestBody(
  body: unknown
): ChatRequestValidationResult {
  const parsed = chatRequestBodySchema.safeParse(body);
  if (!parsed.success) {
    return { ok: false, status: 400, message: FORMAT_ERROR_MESSAGE };
  }

  const { messages } = parsed.data;
  if (messages.length === 0) {
    return { ok: false, status: 400, message: FORMAT_ERROR_MESSAGE };
  }
  if (messages.length > CHAT_REQUEST_LIMITS.maxMessages) {
    return { ok: false, status: 400, message: TOO_MANY_MESSAGES_MESSAGE };
  }

  let totalTextChars = 0;
  for (const message of messages) {
    if (message.parts.length > CHAT_REQUEST_LIMITS.maxPartsPerMessage) {
      return { ok: false, status: 400, message: FORMAT_ERROR_MESSAGE };
    }
    const textChars = countTextChars(message.parts);
    if (textChars > CHAT_REQUEST_LIMITS.maxTextCharsPerMessage) {
      return { ok: false, status: 400, message: MESSAGE_TOO_LONG_MESSAGE };
    }
    totalTextChars += textChars;
  }
  if (totalTextChars > CHAT_REQUEST_LIMITS.maxTotalTextChars) {
    return { ok: false, status: 400, message: TOTAL_TOO_LONG_MESSAGE };
  }

  return {
    ok: true,
    messages: messages as UIMessage<ChatMessageMetadata>[],
  };
}

/**
 * リクエストボディのバイト数が上限以内かを判定する。
 */
export function isChatBodySizeWithinLimit(bodyBytes: number): boolean {
  return bodyBytes <= CHAT_REQUEST_LIMITS.maxBodyBytes;
}
