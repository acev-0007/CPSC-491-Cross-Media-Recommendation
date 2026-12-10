import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createForumPost,
  getMediaPosts,
} from "./mediaForumApi";

function okResponse(body) {
  return { ok: true, status: 200, json: async () => body };
}

describe("mediaForumApi authentication", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects before calling the server when logged out", async () => {
    await expect(getMediaPosts(1)).rejects.toThrow(/log in/i);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends a remembered (localStorage) token", async () => {
    localStorage.setItem("token", "local-token");
    fetch.mockResolvedValue(okResponse({ posts: [] }));

    await getMediaPosts(3);

    const [url, options] = fetch.mock.calls[0];
    expect(url).toMatch(/\/api\/forums\/media\/3\?limit=20$/);
    expect(options.headers.Authorization).toBe("Bearer local-token");
  });

  it("sends a session-only (sessionStorage) token", async () => {
    sessionStorage.setItem("token", "session-token");
    fetch.mockResolvedValue(okResponse({ post: { id: 1 } }));

    await createForumPost(3, "Hello");

    const [, options] = fetch.mock.calls[0];
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe("Bearer session-token");
    expect(JSON.parse(options.body)).toEqual({ content: "Hello" });
  });

  it("surfaces the server error message", async () => {
    localStorage.setItem("token", "t");
    fetch.mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ message: "Media item not found" }),
    });

    await expect(getMediaPosts(999)).rejects.toThrow("Media item not found");
  });
});