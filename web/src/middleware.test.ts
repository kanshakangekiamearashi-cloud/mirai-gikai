import { describe, expect, it } from "vitest";
import {
  difficultyRedirectPath,
  isHtmlAcceptHeader,
  isValidDifficultyLevel,
} from "./middleware";

describe("isValidDifficultyLevel", () => {
  it("should return true for 'normal'", () => {
    expect(isValidDifficultyLevel("normal")).toBe(true);
  });

  it("should return true for 'hard'", () => {
    expect(isValidDifficultyLevel("hard")).toBe(true);
  });

  it("should return false for invalid value", () => {
    expect(isValidDifficultyLevel("easy")).toBe(false);
  });

  it("should return false for empty string", () => {
    expect(isValidDifficultyLevel("")).toBe(false);
  });

  it("should return false for null", () => {
    expect(isValidDifficultyLevel(null)).toBe(false);
  });
});

describe("isHtmlAcceptHeader", () => {
  it("should return true for text/html", () => {
    expect(isHtmlAcceptHeader("text/html")).toBe(true);
  });

  it("should return true for accept header with text/html among others", () => {
    expect(
      isHtmlAcceptHeader(
        "text/html,application/xhtml+xml,application/xml;q=0.9"
      )
    ).toBe(true);
  });

  it("should return false for application/json", () => {
    expect(isHtmlAcceptHeader("application/json")).toBe(false);
  });

  it("should return false for image/png", () => {
    expect(isHtmlAcceptHeader("image/png")).toBe(false);
  });

  it("should return false for empty string", () => {
    expect(isHtmlAcceptHeader("")).toBe(false);
  });
});

describe("difficultyRedirectPath", () => {
  it("?difficulty=hard の旧URLは詳しい版へ誘導する", () => {
    expect(difficultyRedirectPath("/bills/ken-62", "hard")).toBe(
      "/bills/ken-62/detailed"
    );
  });

  it("?difficulty=normal の詳しい版URLはやさしい版へ誘導する", () => {
    expect(difficultyRedirectPath("/bills/ken-62/detailed", "normal")).toBe(
      "/bills/ken-62"
    );
  });

  it("版と一致する旧パラメータは外す（同じパスへ）", () => {
    expect(difficultyRedirectPath("/bills/ken-62", "normal")).toBe(
      "/bills/ken-62"
    );
    expect(difficultyRedirectPath("/bills/ken-62/detailed", "hard")).toBe(
      "/bills/ken-62/detailed"
    );
  });

  it("議案詳細以外・不正な値では誘導しない", () => {
    expect(difficultyRedirectPath("/", "hard")).toBeNull();
    expect(
      difficultyRedirectPath("/bills/ken-62/interview", "hard")
    ).toBeNull();
    expect(difficultyRedirectPath("/bills/ken-62", "easy")).toBeNull();
    expect(difficultyRedirectPath("/bills/ken-62", null)).toBeNull();
  });
});
