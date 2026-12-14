import type { CarModel } from "./types";

export const aeon: CarModel = {
  slug: "aeon",
  name: "Aeon",
  segment: "hypercar",
  tagline: "Speed, held in reserve.",
  thesis:
    "Aeon is the VEYRA idea at its furthest edge: a hypercar where immense speed arrives quietly, and composure is the measure of it.",
  priceFrom: 1_250_000,
  hero: {
    src: "/media/models/aeon/hero-16x9.jpg",
    alt: "The VEYRA Aeon hypercar in Obsidian Noir, front three-quarter view on a dark studio floor, its low glass canopy tracing one unbroken line.",
    width: 1600,
    height: 900,
  },
  lineup: {
    src: "/media/models/aeon/lineup-4x5.jpg",
    alt: "The VEYRA Aeon hypercar in Obsidian Noir, the full car in a front three-quarter portrait view on the dark studio floor.",
    width: 1200,
    height: 1500,
  },
  gallery: [
    {
      src: "/media/models/aeon/gallery-profile-16x9.jpg",
      alt: "The VEYRA Aeon in profile, long tail and short overhangs drawn against a dark backdrop.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/aeon/gallery-wheel-4x5.jpg",
      alt: "Close view of the Aeon's front wheel and carbon-ceramic brake disc, champagne rim details catching the studio light.",
      width: 1200,
      height: 1500,
    },
    {
      src: "/media/models/aeon/gallery-interior-16x9.jpg",
      alt: "Aeon's two-seat cabin, low and wide, with a restrained dashboard and a single curved display.",
      width: 1600,
      height: 900,
    },
  ],
  orbit: [
    {
      src: "/media/models/aeon/orbit/aeon-000-front.jpg",
      alt: "The VEYRA Aeon, front three-quarter view, resting on a dark studio floor.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/aeon/orbit/aeon-045-front-right.jpg",
      alt: "The VEYRA Aeon, front-right view, the nose and right flank in studio light.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/aeon/orbit/aeon-090-right.jpg",
      alt: "The VEYRA Aeon in profile from the right, its low canopy drawn in one line.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/aeon/orbit/aeon-135-rear-right.jpg",
      alt: "The VEYRA Aeon, rear-right view, the long deck and diffuser in shadow.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/aeon/orbit/aeon-180-rear.jpg",
      alt: "The VEYRA Aeon, rear three-quarter view, the rear light blade spanning the tail.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/aeon/orbit/aeon-225-rear-left.jpg",
      alt: "The VEYRA Aeon, rear-left view, the tail and left flank held in low light.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/aeon/orbit/aeon-270-left.jpg",
      alt: "The VEYRA Aeon in profile from the left, the glass canopy unbroken from nose to tail.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/aeon/orbit/aeon-315-front-left.jpg",
      alt: "The VEYRA Aeon, front-left view, the front light blade and left flank in studio light.",
      width: 1600,
      height: 900,
    },
  ],
  model3d: {
    version: 1,
    modelUrl: "/media/models/aeon/aeon.glb",
  },
  keySpecs: [
    { label: "Range", value: "320", unit: "mi" },
    { label: "Peak power", value: "1,410", unit: "hp" },
    { label: "0-60 mph", value: "1.9", unit: "s" },
    { label: "Seats", value: "2" },
  ],
  performanceSpecs: [
    { label: "Top speed", value: "218", unit: "mph" },
    { label: "Battery", value: "118", unit: "kWh" },
    { label: "Peak charge", value: "400", unit: "kW" },
    { label: "Torque", value: "1,240", unit: "lb-ft" },
    { label: "Drag coefficient", value: "0.29", unit: "Cd" },
  ],
  colors: [
    {
      id: "obsidian-noir",
      name: "Obsidian Noir",
      hex: "#0b0c0e",
      heroVariant: {
        src: "/media/models/aeon/colors/obsidian-noir-4x5.jpg",
        alt: "The VEYRA Aeon in Obsidian Noir, front three-quarter view, its surfaces almost black under a single band of light.",
        width: 1200,
        height: 1500,
      },
    },
    {
      id: "champagne-mist",
      name: "Champagne Mist",
      hex: "#c8b48c",
      heroVariant: {
        src: "/media/models/aeon/colors/champagne-mist-4x5.jpg",
        alt: "The VEYRA Aeon in Champagne Mist, front three-quarter view, warm pale paint catching the studio light.",
        width: 1200,
        height: 1500,
      },
    },
  ],
  trims: [
    {
      id: "aeon",
      name: "Aeon",
      priceDelta: 0,
      highlights: [
        "Quad-motor all-wheel drive",
        "Carbon-ceramic brakes",
        "Two-seat cabin in hand-stitched leather",
      ],
    },
    {
      id: "aeon-s",
      name: "Aeon S",
      priceDelta: 185_000,
      highlights: [
        "Track-tuned active aerodynamics",
        "Magnesium wheels",
        "Suede and carbon interior",
      ],
    },
    {
      id: "aeon-atelier",
      name: "Aeon Atelier",
      priceDelta: 420_000,
      highlights: [
        "Bespoke paint and interior commissioned with the Atelier",
        "Personalised drive modes",
        "Delivery by appointment",
      ],
    },
  ],
  story: [
    "Aeon began as a question: what would a hypercar feel like if it were designed around silence? The answer is a low, wide body that lets the air pass instead of fighting it, and a drivetrain so immediate that acceleration feels like the road gathering beneath you.",
    "Two seats sit low and far apart beneath a canopy of glass that meets the sky in one unbroken curve. Inside, every surface is either structural or necessary; what remains was removed with care, not haste.",
    "Aeon is built in small numbers by hand, in the same room where VEYRA's first sketches were drawn. It is the clearest statement of the marque, and the rarest way to hear it.",
  ],
  order: 1,
};
