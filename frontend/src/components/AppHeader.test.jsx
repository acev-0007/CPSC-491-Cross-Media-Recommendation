import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import AppHeader from "./AppHeader";

function renderHeader() {
  return render(
    <MemoryRouter>
      <AppHeader onLogout={vi.fn()} />
    </MemoryRouter>
  );
}

describe("AppHeader forum navigation", () => {
  it("sends Forum to media selection instead of a fixed media ID", () => {
    renderHeader();

    const forumLink = screen.getByRole("link", { name: "Forum" });

    expect(forumLink).toHaveAttribute("href", "/media");
  });

  it("contains no hardcoded media forum link", () => {
    renderHeader();

    const hardcoded = screen
      .getAllByRole("link")
      .filter((link) =>
        link.getAttribute("href")?.startsWith("/media-forum/")
      );

    expect(hardcoded).toHaveLength(0);
  });
});