import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/cars", () => ({
  localCars: { list: vi.fn(async () => []) },
}));

import Home from "@/app/page";

describe("home", () => {
  it("stays readable when the repository returns an empty lineup", async () => {
    render(await Home());
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Silence, in motion.",
    );
  });
});
