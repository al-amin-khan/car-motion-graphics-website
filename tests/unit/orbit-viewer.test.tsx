import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OrbitViewer } from "@/components/model/OrbitViewer";

const frames = [
  { src: "/media/models/aeon/orbit/aeon-000-front.jpg", alt: "front view", width: 1600, height: 900 },
  { src: "/media/models/aeon/orbit/aeon-045-front-right.jpg", alt: "front right", width: 1600, height: 900 },
  { src: "/media/models/aeon/orbit/aeon-090-right.jpg", alt: "right profile", width: 1600, height: 900 },
];

afterEach(cleanup);

describe("OrbitViewer", () => {
  it("renders the first frame and steps through frames", () => {
    render(<OrbitViewer name="Aeon" frames={frames} />);

    expect(screen.getByText("01 / 03")).toBeInTheDocument();
    const stage = document.querySelector("[data-orbit-stage]");
    expect(stage).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Rotate view right" }));
    expect(screen.getByText("02 / 03")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Rotate view left" }));
    expect(screen.getByText("01 / 03")).toBeInTheDocument();
  });

  it("wraps around at the ends", () => {
    render(<OrbitViewer name="Aeon" frames={frames} />);

    fireEvent.click(screen.getByRole("button", { name: "Rotate view left" }));
    expect(screen.getByText("03 / 03")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Rotate view right" }));
    expect(screen.getByText("01 / 03")).toBeInTheDocument();
  });
});
