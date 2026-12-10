import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import MediaDetail from "./MediaDetail";
import { mediaApi } from "../services/mediaApi";

vi.mock("../services/mediaApi", () => ({
  mediaApi: {
    getMediaById: vi.fn(),
  },
}));

function renderDetail(path = "/media/7") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/media/:id" element={<MediaDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("MediaDetail discussion link", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("opens the discussion for the selected media item", async () => {
    mediaApi.getMediaById.mockResolvedValue({
      id: 7,
      title: "Arrival",
      media_type: "movie",
      tags: [],
    });

    renderDetail("/media/7");

    const link = await screen.findByRole("link", {
      name: /open discussion/i,
    });

    expect(link).toHaveAttribute("href", "/media-forum/7");
  });

  it("uses a different ID for a different media item", async () => {
    mediaApi.getMediaById.mockResolvedValue({
      id: 42,
      title: "Dune",
      media_type: "book",
      tags: [],
    });

    renderDetail("/media/42");

    const link = await screen.findByRole("link", {
      name: /open discussion/i,
    });

    expect(link).toHaveAttribute("href", "/media-forum/42");
  });

  it("shows no discussion link when the media is not found", async () => {
    mediaApi.getMediaById.mockRejectedValue(new Error("Media not found"));

    renderDetail("/media/999");

    expect(await screen.findByText(/media not found/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /open discussion/i })
    ).not.toBeInTheDocument();
  });
});