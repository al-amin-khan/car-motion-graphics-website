import type { CarModel } from "./types";

export const vesper: CarModel = {
  slug: "vesper",
  name: "Vesper",
  segment: "gt",
  tagline: "The long road, in no hurry.",
  thesis:
    "Vesper is a grand tourer in the original sense: a beautiful, fast car built for distance, with room for two and a little left over.",
  priceFrom: 210_000,
  hero: {
    src: "/media/models/vesper/hero-16x9.jpg",
    alt: "The VEYRA Vesper grand tourer in Obsidian Noir, front three-quarter view, a long coupe roofline sweeping toward the tail.",
    width: 1600,
    height: 900,
  },
  gallery: [
    {
      src: "/media/models/vesper/gallery-profile-16x9.jpg",
      alt: "The VEYRA Vesper in profile, a long hood and a fast rear screen drawn against a dark backdrop.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/vesper/gallery-cabin-4x5.jpg",
      alt: "Vesper's cabin, intimate and low, with a sweep of glass above and leather the colour of late daylight.",
      width: 1200,
      height: 1500,
    },
    {
      src: "/media/models/vesper/gallery-interior-16x9.jpg",
      alt: "The Vesper dashboard, low and driver-centred, with analogue-feeling dials set into a quiet display.",
      width: 1600,
      height: 900,
    },
  ],
  keySpecs: [
    { label: "Range", value: "350", unit: "mi" },
    { label: "Peak power", value: "780", unit: "hp" },
    { label: "0-60 mph", value: "2.8", unit: "s" },
    { label: "Seats", value: "2+2" },
  ],
  performanceSpecs: [
    { label: "Top speed", value: "198", unit: "mph" },
    { label: "Battery", value: "102", unit: "kWh" },
    { label: "Peak charge", value: "350", unit: "kW" },
    { label: "Torque", value: "820", unit: "lb-ft" },
    { label: "Drag coefficient", value: "0.23", unit: "Cd" },
  ],
  colors: [
    {
      id: "obsidian-noir",
      name: "Obsidian Noir",
      hex: "#0b0c0e",
      heroVariant: {
        src: "/media/models/vesper/colors/obsidian-noir-4x5.jpg",
        alt: "The VEYRA Vesper in Obsidian Noir, front three-quarter view, its coupe body almost black under a single band of light.",
        width: 1200,
        height: 1500,
      },
    },
    {
      id: "vesper-merlot",
      name: "Vesper Merlot",
      hex: "#4a1f24",
      heroVariant: {
        src: "/media/models/vesper/colors/vesper-merlot-4x5.jpg",
        alt: "The VEYRA Vesper in Vesper Merlot, front three-quarter view, deep red paint warming under the studio light.",
        width: 1200,
        height: 1500,
      },
    },
    {
      id: "champagne-mist",
      name: "Champagne Mist",
      hex: "#c8b48c",
      heroVariant: {
        src: "/media/models/vesper/colors/champagne-mist-4x5.jpg",
        alt: "The VEYRA Vesper in Champagne Mist, front three-quarter view, pale warm paint catching the studio light.",
        width: 1200,
        height: 1500,
      },
    },
  ],
  trims: [
    {
      id: "vesper",
      name: "Vesper",
      priceDelta: 0,
      highlights: [
        "Dual-motor all-wheel drive",
        "Adaptive air suspension",
        "Two-plus-two seating in semi-aniline leather",
      ],
    },
    {
      id: "vesper-gt",
      name: "Vesper GT",
      priceDelta: 42_000,
      highlights: [
        "Rear-axle steering",
        "Carbon-ceramic brakes",
        "Touring suspension tuned for distance",
      ],
    },
    {
      id: "vesper-atelier",
      name: "Vesper Atelier",
      priceDelta: 96_000,
      highlights: [
        "Bespoke interior commissioned with the Atelier",
        "Hand-finished veneers",
        "Delivery by appointment",
      ],
    },
  ],
  story: [
    "A grand tourer is judged at hour six, not minute one. Vesper is tuned around that hour: a long-legged drivetrain, a supple ride, and seats that hold you without gripping.",
    "The cabin is intimate but never cramped: one sweep of glass, a low dash, and materials chosen to age well rather than wear out.",
    "It is the VEYRA for the drive you did not need to make.",
  ],
  order: 4,
};
