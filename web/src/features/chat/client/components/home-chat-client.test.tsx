// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HomeChatClient } from "./home-chat-client";

const useChatMock = vi.hoisted(() => vi.fn());
const usePathnameMock = vi.hoisted(() => vi.fn());
const sendMessageMock = vi.hoisted(() => vi.fn());

vi.mock("@ai-sdk/react", () => ({ useChat: useChatMock }));
vi.mock("next/navigation", () => ({ usePathname: usePathnameMock }));
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));
vi.mock("./chat-window", () => ({
  ChatWindow: (props: { isOpen: boolean }) => (
    <div data-testid="chat-window" data-open={props.isOpen} />
  ),
}));

function renderHomeChatClient() {
  return render(
    <HomeChatClient currentDifficulty="normal" bills={[]}>
      <p>わからない言葉の説明文です。</p>
    </HomeChatClient>
  );
}

beforeEach(() => {
  // jsdomのRangeにはgetBoundingClientRectが無いため、位置だけスタブする
  Range.prototype.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 0,
      width: 100,
      height: 20,
      top: 0,
      left: 0,
      bottom: 20,
      right: 100,
      toJSON: () => ({}),
    }) as DOMRect;
  sendMessageMock.mockClear();
  usePathnameMock.mockReturnValue("/");
  useChatMock.mockReturnValue({
    messages: [],
    sendMessage: sendMessageMock,
    status: "ready",
  });
  vi.spyOn(globalThis.crypto, "randomUUID").mockReturnValue(
    "00000000-0000-4000-8000-000000000001"
  );
});

describe("HomeChatClient", () => {
  it("childrenとチャットボタンを描画する", () => {
    renderHomeChatClient();

    expect(
      screen.getByText("わからない言葉の説明文です。")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "議案について質問する" })
    ).toBeInTheDocument();
  });

  it("本文を選択すると「AIに質問」ツールチップが出て、選択文でチャットが開く", async () => {
    const user = userEvent.setup();
    renderHomeChatClient();

    // 本文のテキストノード全体を選択し、selectionchangeを発火させる
    const textNode = screen.getByText("わからない言葉の説明文です。")
      .firstChild as Text;
    const range = document.createRange();
    range.selectNodeContents(textNode);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    act(() => {
      document.dispatchEvent(new Event("selectionchange"));
    });

    const tooltipButton = await screen.findByRole("button", {
      name: "AIに質問",
    });
    await user.click(tooltipButton);

    expect(sendMessageMock).toHaveBeenCalledTimes(1);
    expect(sendMessageMock.mock.calls[0][0].text).toBe(
      "「わからない言葉の説明文です。」について教えてください。"
    );
    expect(screen.getByTestId("chat-window")).toHaveAttribute(
      "data-open",
      "true"
    );
  });
});
