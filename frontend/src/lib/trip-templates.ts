export interface TripTemplate {
  id: string;
  title: string;
  titleAm: string;
  description: string;
  placeIds: string[];
  estimatedBudget: number;
  durationHours: number;
}

export const tripTemplates: TripTemplate[] = [
  {
    id: "brunch-crawl",
    title: "Bole Brunch Crawl",
    titleAm: "የቦሌ ብራንች ጉዞ",
    description: "Coffee → garden café → late lunch",
    placeIds: ["kaldis-bole", "garden-cafe", "yod-abyssinia"],
    estimatedBudget: 1200,
    durationHours: 4,
  },
  {
    id: "cultural-morning",
    title: "Cultural Morning",
    titleAm: "ባህላዊ ጠዋት",
    description: "Traditional breakfast and coffee ceremony",
    placeIds: ["yod-abyssinia", "kaldis-bole"],
    estimatedBudget: 800,
    durationHours: 3,
  },
  {
    id: "nightlife",
    title: "Nightlife Loop",
    titleAm: "የሌሊት ዑደት",
    description: "Rooftop sunset → jazz → late lounge",
    placeIds: ["sky-lounge", "jazz-night", "rooftop-mix"],
    estimatedBudget: 2500,
    durationHours: 6,
  },
];
