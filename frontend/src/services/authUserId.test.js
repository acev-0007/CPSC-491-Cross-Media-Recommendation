import { beforeEach, describe, expect, test } from "vitest";

import { readAuthUserId } from "./authSession";

function toBase64Url(text) {
  return btoa(text)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function makeToken(payload) {
  return `header.${toBase64Url(JSON.stringify(payload))}.signature`;
}

describe("readAuthUserId", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  test("returns null when nobody is logged in", () => {
    expect(readAuthUserId()).toBeNull();
  });

  test("reads the user ID from a remembered (localStorage) token", () => {
    localStorage.setItem("token", makeToken({ userId: 5 }));

    expect(readAuthUserId()).toBe(5);
  });

  test("reads the user ID from a session-only (sessionStorage) token", () => {
    sessionStorage.setItem("token", makeToken({ userId: 9 }));

    expect(readAuthUserId()).toBe(9);
  });

  test("decodes base64url payloads that contain - or _ characters", () => {
    const payload = { userId: 12, note: "???>>>" };
    const encoded = toBase64Url(JSON.stringify(payload));

    expect(/[-_]/.test(encoded)).toBe(true);

    localStorage.setItem("token", `header.${encoded}.signature`);

    expect(readAuthUserId()).toBe(12);
  });

  test("returns null for malformed tokens or invalid IDs", () => {
    localStorage.setItem("token", "not-a-jwt");
    expect(readAuthUserId()).toBeNull();

    localStorage.setItem("token", makeToken({ userId: -3 }));
    expect(readAuthUserId()).toBeNull();

    localStorage.setItem("token", makeToken({ userId: "abc" }));
    expect(readAuthUserId()).toBeNull();
  });
});