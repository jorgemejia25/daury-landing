import { describe, expect, it } from "vitest";
import { actionFailure, actionLang, isVerifiedReturn, parseActionParams, passwordProblem } from "./action-params";

describe("email action params", () => {
  it("accepts every Firebase mode with code and api key", () => {
    for (const mode of ["verifyEmail", "resetPassword", "recoverEmail", "verifyAndChangeEmail"]) {
      expect(parseActionParams(`?mode=${mode}&oobCode=abc&apiKey=key&lang=en`)).toEqual({ ok: true, mode, oobCode: "abc", apiKey: "key", lang: "en" });
    }
  });

  it("rejects missing or unknown parameters", () => {
    expect(parseActionParams("")).toEqual({ ok: false, lang: "es" });
    expect(parseActionParams("?mode=verifyEmail&apiKey=key")).toEqual({ ok: false, lang: "es" });
    expect(parseActionParams("?mode=verifyEmail&oobCode=abc")).toEqual({ ok: false, lang: "es" });
    expect(parseActionParams("?mode=signIn&oobCode=abc&apiKey=key").ok).toBe(false);
  });

  it("detects the return from Firebase's own verification page", () => {
    expect(isVerifiedReturn("?listo=1")).toBe(true);
    expect(isVerifiedReturn("?listo=1&lang=en")).toBe(true);
    expect(isVerifiedReturn("")).toBe(false);
    expect(isVerifiedReturn("?mode=verifyEmail&oobCode=abc&apiKey=key&continueUrl=x&listo=1")).toBe(false);
  });

  it("defaults to Spanish", () => {
    expect(actionLang(null)).toBe("es");
    expect(actionLang("es-419")).toBe("es");
    expect(actionLang("fr")).toBe("es");
    expect(actionLang("EN-us")).toBe("en");
  });

  it("maps Firebase errors to page states", () => {
    expect(actionFailure({ code: "auth/expired-action-code" })).toBe("expired");
    expect(actionFailure({ code: "auth/invalid-action-code" })).toBe("expired");
    expect(actionFailure({ code: "auth/invalid-api-key" })).toBe("invalid");
    expect(actionFailure({ code: "auth/weak-password" })).toBe("weak-password");
    expect(actionFailure({ code: "auth/network-request-failed" })).toBe("network");
    expect(actionFailure(new Error("x"))).toBe("unknown");
    expect(actionFailure(null)).toBe("unknown");
  });

  it("validates the new password", () => {
    expect(passwordProblem("1234567", "1234567")).toBe("short");
    expect(passwordProblem("12345678", "12345679")).toBe("mismatch");
    expect(passwordProblem("12345678", "12345678")).toBeNull();
  });
});
