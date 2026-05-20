import place1 from "@/assets/place-1.jpg";
import place2 from "@/assets/place-2.jpg";
import place3 from "@/assets/place-3.jpg";
import place4 from "@/assets/place-4.jpg";
import event1 from "@/assets/event-1.jpg";
import cp1 from "@/assets/checkpoint-1.jpg";
import cp2 from "@/assets/checkpoint-2.jpg";
import cp3 from "@/assets/checkpoint-3.jpg";

export type Difficulty = "easy" | "moderate" | "tricky";
export type DestinationType = "restaurant" | "cafe" | "event";

export interface Checkpoint {
  id: string;
  title: string;
  instruction: string;
  landmark: string;
  image: string;
}

export interface Destination {
  id: string;
  type: DestinationType;
  name: string;
  tagline: string;
  neighborhood: string;
  cuisine?: string;
  image: string;
  gallery: string[];
  rating: number;
  reviewCount: number;
  priceLevel: 1 | 2 | 3 | 4;
  isOpen: boolean;
  hours: string;
  verifiedAgo: string;
  scoutVerified: boolean;
  difficulty: Difficulty;
  crowd: "quiet" | "lively" | "packed";
  tags: string[];
  description: string;
  nearestLandmark: string;
  walkFromLandmark: string;
  lat: number;
  lng: number;
  checkpoints: Checkpoint[];
  eventDate?: string;
  eventPrice?: string;
}

const baseCheckpoints: Checkpoint[] = [
  {
    id: "c1",
    title: "Start at Edna Mall",
    instruction: "Face Dashen Bank with Edna Mall behind you.",
    landmark: "Edna Mall, Bole",
    image: cp1,
  },
  {
    id: "c2",
    title: "Walk down the side street",
    instruction: "Take the small road beside Dashen Bank, past the kiosks.",
    landmark: "Antika shop on your left",
    image: cp2,
  },
  {
    id: "c3",
    title: "Wooden door, you're here",
    instruction: "Look for the wooden door with the red sign — that's the entrance.",
    landmark: "Hand-painted Restaurant sign",
    image: cp3,
  },
];

export const destinations: Destination[] = [
  {
    id: "yod-abyssinia",
    type: "restaurant",
    name: "Yod Abyssinia",
    tagline: "Cultural Ethiopian dining with live azmari music",
    neighborhood: "Bole",
    cuisine: "Ethiopian",
    image: place1,
    gallery: [place1, place3, cp3],
    rating: 4.7,
    reviewCount: 1284,
    priceLevel: 2,
    isOpen: true,
    hours: "11:00 – 23:00",
    verifiedAgo: "2 days ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "lively",
    tags: ["live music", "groups", "tourist friendly"],
    description:
      "A beloved cultural spot where injera comes with stories. Live azmari music every night, generous shared platters, and warm wooden interiors.",
    nearestLandmark: "Edna Mall",
    walkFromLandmark: "4 min walk",
    lat: 8.9973,
    lng: 38.787,
    checkpoints: baseCheckpoints,
  },
  {
    id: "kaldis-bole",
    type: "cafe",
    name: "Kaldi's Coffee",
    tagline: "Specialty Ethiopian coffee, always reliable",
    neighborhood: "Bole",
    image: place2,
    gallery: [place2, cp2],
    rating: 4.4,
    reviewCount: 902,
    priceLevel: 2,
    isOpen: true,
    hours: "06:30 – 22:00",
    verifiedAgo: "1 day ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "packed",
    tags: ["wifi", "breakfast", "to-go"],
    description:
      "The most consistent specialty coffee in Bole. Roast-of-the-day macchiatos, fast wifi, and a quiet upstairs corner most people miss.",
    nearestLandmark: "Friendship Mall",
    walkFromLandmark: "2 min walk",
    lat: 8.9946,
    lng: 38.7903,
    checkpoints: baseCheckpoints.slice(0, 2),
  },
  {
    id: "sky-lounge",
    type: "restaurant",
    name: "Sky Lounge",
    tagline: "Rooftop sunset views over the city",
    neighborhood: "Kazanchis",
    cuisine: "International",
    image: place3,
    gallery: [place3, cp1],
    rating: 4.6,
    reviewCount: 540,
    priceLevel: 3,
    isOpen: true,
    hours: "17:00 – 02:00",
    verifiedAgo: "5 hours ago",
    scoutVerified: true,
    difficulty: "tricky",
    crowd: "lively",
    tags: ["rooftop", "date night", "cocktails"],
    description:
      "Take the unmarked elevator to the 12th floor. The entrance is behind the hotel reception — easy to miss without help.",
    nearestLandmark: "Radisson Blu",
    walkFromLandmark: "Inside the building",
    lat: 9.0132,
    lng: 38.761,
    checkpoints: baseCheckpoints,
  },
  {
    id: "garden-cafe",
    type: "cafe",
    name: "The Garden",
    tagline: "Hidden courtyard café behind a quiet gate",
    neighborhood: "Kazanchis",
    image: place4,
    gallery: [place4, cp2],
    rating: 4.8,
    reviewCount: 312,
    priceLevel: 2,
    isOpen: true,
    hours: "08:00 – 20:00",
    verifiedAgo: "3 days ago",
    scoutVerified: true,
    difficulty: "tricky",
    crowd: "quiet",
    tags: ["garden", "quiet", "brunch"],
    description:
      "A walled garden you'd never guess existed. The gate is unmarked — look for the bougainvillea spilling over a low wall.",
    nearestLandmark: "Italian Embassy",
    walkFromLandmark: "6 min walk",
    lat: 9.0178,
    lng: 38.7592,
    checkpoints: baseCheckpoints,
  },
];

export const events: Destination[] = [
  {
    id: "jazz-night",
    type: "event",
    name: "Mulatu Astatke Tribute Night",
    tagline: "Ethio-jazz live at African Jazz Village",
    neighborhood: "Hilton District",
    image: event1,
    gallery: [event1, place3],
    rating: 4.9,
    reviewCount: 87,
    priceLevel: 3,
    isOpen: true,
    hours: "Doors 20:00",
    verifiedAgo: "1 hour ago",
    scoutVerified: true,
    difficulty: "moderate",
    crowd: "packed",
    tags: ["live music", "jazz", "tonight"],
    description:
      "An intimate tribute to the father of Ethio-jazz. Limited seating — arrive by 19:30. The entrance is through the Ghion Hotel basement.",
    nearestLandmark: "Ghion Hotel",
    walkFromLandmark: "Hotel basement",
    lat: 9.0206,
    lng: 38.7617,
    checkpoints: baseCheckpoints,
    eventDate: "Tonight · 20:00",
    eventPrice: "500 ETB",
  },
  {
    id: "rooftop-mix",
    type: "event",
    name: "Sunset Rooftop Sessions",
    tagline: "DJ Rophnan b2b local talent",
    neighborhood: "Bole",
    image: place3,
    gallery: [place3],
    rating: 4.7,
    reviewCount: 156,
    priceLevel: 3,
    isOpen: true,
    hours: "Doors 17:00",
    verifiedAgo: "Today",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "packed",
    tags: ["dj", "rooftop", "saturday"],
    description: "Weekly sunset to midnight rooftop session. Best to arrive before sunset for the skyline.",
    nearestLandmark: "Bole Medhanealem",
    walkFromLandmark: "3 min walk",
    lat: 8.9936,
    lng: 38.7871,
    checkpoints: baseCheckpoints,
    eventDate: "Sat · 17:00",
    eventPrice: "300 ETB",
  },
];

export const allItems = [...destinations, ...events];

export function getById(id: string): Destination | undefined {
  return allItems.find((d) => d.id === id);
}

export const neighborhoods = [
  { name: "Bole", count: 124, vibe: "Modern, walkable" },
  { name: "Kazanchis", count: 67, vibe: "Quiet, hidden gems" },
  { name: "Piazza", count: 89, vibe: "Historic, lively" },
  { name: "Sarbet", count: 45, vibe: "Local, authentic" },
  { name: "CMC", count: 38, vibe: "Family, residential" },
];
