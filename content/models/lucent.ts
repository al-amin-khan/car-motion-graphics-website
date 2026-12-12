import type { CarModel } from "./types";

export const lucent: CarModel = {
  slug: "lucent",
  name: "Lucent",
  segment: "sedan",
  tagline: "The quiet between two places.",
  thesis:
    "Lucent is the VEYRA sedan for the person who arrives rested: a long, low car whose calm cabin is the reason it exists.",
  priceFrom: 148_000,
  hero: {
    src: "/media/models/lucent/hero-16x9.jpg",
    alt: "The VEYRA Lucent executive sedan in Glacier Porcelain, front three-quarter view in a dark studio, its long roofline settling toward the rear.",
    width: 1600,
    height: 900,
  },
  gallery: [
    {
      src: "/media/models/lucent/gallery-profile-16x9.jpg",
      alt: "The VEYRA Lucent in profile, a long hood and a low glasshouse drawn in a single quiet line.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/lucent/gallery-rear-seat-4x5.jpg",
      alt: "Lucent's rear cabin, upholstered in pale leather, with generous legroom and a soft band of daylight across the seat.",
      width: 1200,
      height: 1500,
    },
    {
      src: "/media/models/lucent/gallery-interior-16x9.jpg",
      alt: "The Lucent dashboard, low and uncluttered, with a wide central display and open-pore veneer.",
      width: 1600,
      height: 900,
    },
  ],
  keySpecs: [
    { label: "Range", value: "440", unit: "mi" },
    { label: "Peak power", value: "620", unit: "hp" },
    { label: "0-60 mph", value: "3.3", unit: "s" },
    { label: "Seats", value: "5" },
  ],
  performanceSpecs: [
    { label: "Top speed", value: "168", unit: "mph" },
    { label: "Battery", value: "108", unit: "kWh" },
    { label: "Peak charge", value: "320", unit: "kW" },
    { label: "Torque", value: "700", unit: "lb-ft" },
    { label: "Drag coefficient", value: "0.19", unit: "Cd" },
  ],
  colors: [
    {
      id: "glacier-porcelain",
      name: "Glacier Porcelain",
      hex: "#e9e5dc",
      heroVariant: {
        src: "/media/models/lucent/colors/glacier-porcelain-4x5.jpg",
        alt: "The VEYRA Lucent in Glacier Porcelain, front three-quarter view, its white body soft against the dark studio floor.",
        width: 1200,
        height: 1500,
      },
    },
    {
      id: "obsidian-noir",
      name: "Obsidian Noir",
      hex: "#0b0c0e",
      heroVariant: {
        src: "/media/models/lucent/colors/obsidian-noir-4x5.jpg",
        alt: "The VEYRA Lucent in Obsidian Noir, front three-quarter view, its long surfaces almost black under a single band of light.",
        width: 1200,
        height: 1500,
      },
    },
    {
      id: "midnight-sapphire",
      name: "Midnight Sapphire",
      hex: "#17233a",
      heroVariant: {
        src: "/media/models/lucent/colors/midnight-sapphire-4x5.jpg",
        alt: "The VEYRA Lucent in Midnight Sapphire, front three-quarter view, deep blue paint holding a quiet reflection.",
        width: 1200,
        height: 1500,
      },
    },
  ],
  trims: [
    {
      id: "lucent",
      name: "Lucent",
      priceDelta: 0,
      highlights: [
        "Dual-motor all-wheel drive",
        "Adaptive air suspension",
        "Heated and ventilated seats in semi-aniline leather",
      ],
    },
    {
      id: "lucent-s",
      name: "Lucent S",
      priceDelta: 34_000,
      highlights: [
        "Rear-axle steering",
        "Executive rear seating with a centre console",
        "Twenty-three-speaker sound system",
      ],
    },
    {
      id: "lucent-atelier",
      name: "Lucent Atelier",
      priceDelta: 78_000,
      highlights: [
        "Bespoke interior commissioned with the Atelier",
        "Hand-finished veneers",
        "Delivery by appointment",
      ],
    },
  ],
  story: [
    "A sedan is a room that moves. Lucent takes that literally: the cabin was shaped first and the body drawn around it, so the rear seat has the same light and the same quiet as the front.",
    "The electric drivetrain is nearly silent by nature; the work was in removing what remained. Acoustic glass, sealed wheel wells, and a floor that absorbs the road instead of relaying it.",
    "It is the VEYRA you would choose to be driven in, and the one you keep driving yourself.",
  ],
  order: 2,
};
