import { describe, expect, it } from "vitest";
import {
  hasSupabaseAuthTokenCookie,
  isSupabaseAuthTokenCookie,
} from "./auth-cookie";

describe("isSupabaseAuthTokenCookie", () => {
  it("通常のセッション Cookie 名に一致する", () => {
    expect(
      isSupabaseAuthTokenCookie("sb-htzmxfxozeigrsfqnhap-auth-token")
    ).toBe(true);
  });

  it("分割されたセッション Cookie 名（.0 / .1）にも一致する", () => {
    expect(
      isSupabaseAuthTokenCookie("sb-htzmxfxozeigrsfqnhap-auth-token.0")
    ).toBe(true);
    expect(
      isSupabaseAuthTokenCookie("sb-htzmxfxozeigrsfqnhap-auth-token.1")
    ).toBe(true);
  });

  it("セッション以外の Cookie 名には一致しない", () => {
    expect(isSupabaseAuthTokenCookie("bill_difficulty_level")).toBe(false);
    expect(
      isSupabaseAuthTokenCookie("sb-htzmxfxozeigrsfqnhap-auth-token-extra")
    ).toBe(false);
    expect(isSupabaseAuthTokenCookie("")).toBe(false);
  });
});

describe("hasSupabaseAuthTokenCookie", () => {
  it("一覧にセッション Cookie があれば true", () => {
    expect(
      hasSupabaseAuthTokenCookie([
        "bill_difficulty_level",
        "sb-htzmxfxozeigrsfqnhap-auth-token.0",
      ])
    ).toBe(true);
  });

  it("一覧にセッション Cookie がなければ false", () => {
    expect(hasSupabaseAuthTokenCookie(["bill_difficulty_level"])).toBe(false);
    expect(hasSupabaseAuthTokenCookie([])).toBe(false);
  });
});
