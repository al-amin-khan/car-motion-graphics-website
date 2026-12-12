import type { CarModel } from "./types";

export const meridian: CarModel = {
  slug: "meridian",
  name: "Meridian",
  segment: "suv",
  tagline: "The high road, taken quietly.",
  thesis:
    "Meridian is an SUV that treats capability as a given and presence as the goal: it goes anywhere, and it does so without raising its voice.",
  priceFrom: 118_000,
  hero: {
    src: "/media/models/meridian/hero-16x9.jpg",
    alt: "The VEYRA Meridian luxury SUV in Champagne Mist, front three-quarter view on a dark studio floor, tall body drawn low over large wheels.",
    width: 1600,
    height: 900,
  },
  gallery: [
    {
      src: "/media/models/meridian/gallery-profile-16x9.jpg",
      alt: "The VEYRA Meridian in profile, a long wheelbase and a roofline that runs in one motion toward the tail.",
      width: 1600,
      height: 900,
    },
    {
      src: "/media/models/meridian/gallery-second-row-4x5.jpg",
      alt: "Meridian's second row with captain's chairs, deep carpets and daylight falling through the panoramic roof.",
      width: 1200,
      height: 1500,
    },
    {
      src: "/media/models/meridian/gallery-interior-16x9.jpg",
      alt: "The Meridian cabin, three rows arranged like a room, with warm veneer and a wide, quiet dashboard.",
      width: 1600,
      height: 900,
    },
  ],
  keySpecs: [
    { label: "Range", value: "380", unit: "mi" },
    { label: "Peak power", value: "560", unit: "hp" },
    { label: "0-60 mph", value: "3.9", unit: "s" },
    { label: "Seats", value: "7" },
  ],
  performanceSpecs: [
    { label: "Top speed", value: "155", unit: "mph" },
    { label: "Battery", value: "112", unit: "kWh" },
    { label: "Peak charge", value: "300", unit: "kW" },
    { label: "Torque", value: "640", unit: "lb-ft" },
    { label: "Drag coefficient", value: "0.25", unit: "Cd" },
  ],
  colors: [
    {
      id: "champagne-mist",
      name: "Champagne Mist",
      hex: "#c8b48c",
      heroVariant: {
        src: "/media/models/meridian/colors/champagne-mist-4x5.jpg",
        alt: "The VEYRA Meridian in Champagne Mist, front three-quarter view, warm pale paint against a dark studio floor.",
        width: 1200,
        height: 1500,
      },
    },
    {
      id: "forest-verdigris",
      name: "Forest Verdigris",
      hex: "#2e3a33",
      heroVariant: {
        src: "/media/models/meridian/colors/forest-verdigris-4x5.jpg",
        alt: "The VEYRA Meridian in Forest Verdigris, front three-quarter view, deep green paint holding a soft reflection.",
        width: 1200,
        height: 1500,
      },
    },
    {
      id: "obsidian-noir",
      name: "Obsidian Noir",
      hex: "#0b0c0e",
      heroVariant: {
        src: "/media/models/meridian/colors/obsidian-noir-4x5.jpg",
        alt: "The VEYRA Meridian in Obsidian Noir, front three-quarter view, its tall body almost black under a single band of light.",
        width: 1200,
        height: 1500,
      },
    },
  ],
  trims: [
    {
      id: "meridian",
      name: "Meridian",
      priceDelta: 0,
      highlights: [
        "Dual-motor all-wheel drive",
        "Adaptive air suspension with six inches of ride range",
        "Three-row seating for seven",
      ],
    },
    {
      id: "meridian-s",
      name: "Meridian S",
      priceDelta: 28_000,
      highlights: [
        "Rear-axle steering",
        "Executive second row with captain's chairs",
        "Panoramic glass roof",
      ],
    },
    {
      id: "meridian-atelier",
      name: "Meridian Atelier",
      priceDelta: 64_000,
      highlights: [
        "Bespoke interior commissioned with the Atelier",
        "Hand-finished veneers",
        "Delivery by appointment",
      ],
    },
  ],
  story: [
    "The SUV is the hardest shape to keep elegant. Meridian answers with proportion: a long wheelbase, a roofline drawn in a single motion, and a body that sits low over its wheels until the road asks for height.",
    "Inside, the seats are arranged like a room rather than a cabin: three rows with real legroom, real light, and a cargo floor flat enough to live from.",
    "It is the VEYRA for families, for houses at distance, for weather. It will take you to the mountain and then say nothing about it.",
  ],
  order: 3,
};
