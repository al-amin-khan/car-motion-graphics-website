import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import NotFound from "@/app/not-found";
import { Wordmark } from "@/components/brand/Wordmark";
import { Footer } from "@/components/chrome/Footer";
import { Nav } from "@/components/chrome/Nav";

afterEach(cleanup);

const PRIMARY_ROUTES = [
  { name: "Models", href: "/models" },
  { name: "Marque", href: "/marque" },
  { name: "Reserve", href: "/reserve" },
];

describe("Nav", () => {
  it("renders the wordmark as a link home", () => {
    render(<Nav />);

    const link = screen.getByRole("link", { name: "VEYRA" });

    expect(link).toHaveAttribute("href", "/");
    expect(link.querySelector("svg")).not.toBeNull();
  });

  it("renders Models, Marque and Reserve with accessible names", () => {
    render(<Nav />);

    // The disclosure is closed on mobile; open it so the links are exposed.
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));

    for (const route of PRIMARY_ROUTES) {
      expect(screen.getByRole("link", { name: route.name })).toHaveAttribute(
        "href",
        route.href,
      );
    }
  });

  it("is a disclosure: the menu button toggles aria-expanded and the menu", () => {
    render(<Nav />);

    const button = screen.getByRole("button", { name: "Menu" });
    const menu = document.getElementById(
      button.getAttribute("aria-controls") ?? "",
    );

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(menu).not.toBeNull();
    // Closed on mobile; the `md:flex` utility still shows it on desktop.
    expect(menu).toHaveClass("hidden");

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(menu).not.toHaveClass("hidden");

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(menu).toHaveClass("hidden");
  });
});

describe("Wordmark", () => {
  it("is decorative by default", () => {
    const { container } = render(<Wordmark />);

    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("takes an accessible name when labelled", () => {
    render(<Wordmark label="VEYRA" />);

    expect(screen.getByRole("img", { name: "VEYRA" })).toBeInTheDocument();
  });

  it("draws five distinct letterforms at strictly increasing x offsets", () => {
    const { container } = render(<Wordmark />);

    const letters = [...container.querySelectorAll("svg g[data-letter]")];

    expect(letters.map((letter) => letter.getAttribute("data-letter"))).toEqual([
      "V",
      "E",
      "Y",
      "R",
      "A",
    ]);

    const offsets = letters.map((letter) => {
      const match = letter
        .getAttribute("transform")
        ?.match(/^translate\((-?\d+(?:\.\d+)?) 0\)$/);

      expect(match).not.toBeNull();
      return Number(match?.[1]);
    });

    for (let index = 1; index < offsets.length; index += 1) {
      expect(offsets[index]).toBeGreaterThan(offsets[index - 1]);
    }

    for (const letter of letters) {
      expect(letter.querySelector("path")?.getAttribute("d")).toBeTruthy();
    }
  });
});

describe("Footer", () => {
  it("links to every route in the sitemap", () => {
    render(<Footer />);

    const nav = screen.getByRole("navigation", { name: "Footer" });
    const routes = [{ name: "Home", href: "/" }, ...PRIMARY_ROUTES];

    for (const route of routes) {
      expect(within(nav).getByRole("link", { name: route.name })).toHaveAttribute(
        "href",
        route.href,
      );
    }
  });

  it("shows the legal line", () => {
    render(<Footer />);

    expect(screen.getByText(/all rights reserved/i)).toBeInTheDocument();
  });
});

describe("NotFound", () => {
  it("renders the 404 line and a way home", () => {
    render(<NotFound />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "The road ends here.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /home/i })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
