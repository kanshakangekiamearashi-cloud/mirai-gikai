import type { TextStreamPart, ToolSet } from "ai";
import {
  CHAT_VALIDATION_FALLBACK_MESSAGE,
  type ChatValidationFacts,
  validateChatAnswer,
} from "./validate-chat-answer";

/**
 * streamText の experimental_transform 用: 回答テキストをバッファし、
 * 生成完了時にバリデータで照合してから流す（フェーズ5・段階1）。
 *
 * テキスト以外のパート（ツール呼び出し等）はそのまま通す。
 * 不一致の場合はバッファしたテキストを破棄し、定型文に差し替える。
 * これにより「数値・日付・結果が公式記録と食い違う回答」を利用者に
 * 見せない。代償としてテキストの表示開始は生成完了まで遅れる。
 */
export function createAnswerValidationTransform(
  facts: ChatValidationFacts | null
) {
  return (): TransformStream<
    TextStreamPart<ToolSet>,
    TextStreamPart<ToolSet>
  > => {
    let buffering = false;
    let buffer = "";
    let textId: string | undefined;
    let pendingEnd: TextStreamPart<ToolSet> | null = null;

    const flushBuffer = (
      controller: TransformStreamDefaultController<TextStreamPart<ToolSet>>
    ) => {
      if (!facts || (!buffering && !buffer)) {
        return;
      }
      const validation = validateChatAnswer(buffer, facts);
      if (!validation.ok) {
        console.error(
          "Chat answer validation failed:",
          JSON.stringify(validation.violations)
        );
      }
      const text = validation.ok ? buffer : CHAT_VALIDATION_FALLBACK_MESSAGE;
      const id = textId ?? "answer";
      controller.enqueue({
        type: "text-start",
        id,
      } as TextStreamPart<ToolSet>);
      controller.enqueue({
        type: "text-delta",
        id,
        text,
      } as TextStreamPart<ToolSet>);
      controller.enqueue(
        pendingEnd ?? ({ type: "text-end", id } as TextStreamPart<ToolSet>)
      );
      buffer = "";
      buffering = false;
      pendingEnd = null;
    };

    return new TransformStream<
      TextStreamPart<ToolSet>,
      TextStreamPart<ToolSet>
    >({
      transform(chunk, controller) {
        if (!facts) {
          controller.enqueue(chunk);
          return;
        }
        switch (chunk.type) {
          case "text-start":
            buffering = true;
            textId = chunk.id;
            return; // 保留
          case "text-delta":
            if (buffering) {
              buffer += chunk.text ?? "";
              return; // 保留
            }
            controller.enqueue(chunk);
            return;
          case "text-end":
            if (buffering) {
              pendingEnd = chunk;
              return; // finish まで保留
            }
            controller.enqueue(chunk);
            return;
          case "finish":
            flushBuffer(controller);
            controller.enqueue(chunk);
            return;
          default:
            controller.enqueue(chunk);
        }
      },
      flush(controller) {
        // finish を経ずに終わる異常系: バッファが残っていれば検証して出す
        flushBuffer(controller);
      },
    });
  };
}
