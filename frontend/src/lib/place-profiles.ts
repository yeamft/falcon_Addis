import type { Destination } from "@/lib/mock-data";

export interface MenuItem {
  name: string;
  description?: string;
  priceEtb: number;
  category: string;
  tags?: string[];
}

export interface PlaceService {
  name: string;
  detail: string;
  available: boolean;
}

export interface PlaceProfile {
  menu?: MenuItem[];
  menuNote?: string;
  services?: PlaceService[];
  vibe?: {
    crowd?: string;
    noise?: string;
    atmosphere?: string;
    music?: string;
    bestFor?: string[];
  };
  seating?: Partial<{
    summary: string;
    indoor: string;
    outdoor: string;
    capacity: string;
    reservations: string;
    waitTime: string;
  }>;
  goodToKnow?: string[];
  dressCode?: string;
  fastingFriendly?: boolean;
  groupFriendly?: boolean;
}

/** Full menus + services for every catalog place */
export const PLACE_PROFILES: Record<string, PlaceProfile> = {
  "yod-abyssinia": {
    menu: [
      {
        category: "Sharing platters",
        name: "Yod Special Beyaynetu",
        description: "Mixed wot for 2–3",
        priceEtb: 890,
        tags: ["signature"],
      },
      {
        category: "Sharing platters",
        name: "Vegetarian fasting platter",
        priceEtb: 650,
        tags: ["fasting-friendly"],
      },
      { category: "Mains", name: "Tibs (beef or lamb)", priceEtb: 520 },
      { category: "Mains", name: "Doro wat", priceEtb: 480 },
      { category: "Drinks", name: "St. George / Dashen beer", priceEtb: 85 },
      { category: "Drinks", name: "Honey wine (tej)", priceEtb: 120 },
      { category: "Drinks", name: "Fresh juice", priceEtb: 95 },
    ],
    services: [
      { name: "Dine-in", detail: "Traditional mesob seating & shared platters", available: true },
      { name: "Live entertainment", detail: "Azmari music nightly from ~20:00", available: true },
      { name: "Group bookings", detail: "Tables for 8–20 with advance notice", available: true },
      { name: "Private events", detail: "Half-hall buyouts on quiet nights", available: true },
      { name: "Takeaway", detail: "Limited — call ahead", available: false },
      { name: "Delivery", detail: "Not offered", available: false },
    ],
    vibe: {
      crowd: "Lively — groups and celebrations",
      noise: "Live music evenings",
      atmosphere: "Traditional cultural dining, colorful decor",
      music: "Azmari live music nightly from ~20:00",
      bestFor: ["Cultural night out", "Groups", "Visitors", "Live music"],
    },
    dressCode: "Smart casual — no strict code",
    fastingFriendly: true,
    groupFriendly: true,
  },
  "kaldis-bole": {
    menu: [
      { category: "Coffee", name: "Macchiato", priceEtb: 45 },
      { category: "Coffee", name: "Pour-over (single origin)", priceEtb: 95, tags: ["signature"] },
      { category: "Coffee", name: "Iced latte", priceEtb: 75 },
      { category: "Pastries", name: "Croissant", priceEtb: 65 },
      { category: "Pastries", name: "Local honey cake", priceEtb: 85 },
      { category: "Light bites", name: "Avocado toast", priceEtb: 180 },
      {
        category: "Light bites",
        name: "Shiro breakfast wrap",
        priceEtb: 120,
        tags: ["fasting-friendly"],
      },
    ],
    services: [
      { name: "Dine-in", detail: "Ground floor + upstairs study area", available: true },
      { name: "Wi‑Fi workspace", detail: "Reliable internet for remote work", available: true },
      { name: "Takeaway", detail: "Coffee & pastries to go", available: true },
      { name: "Meeting nook", detail: "Small tables for 2–4", available: true },
      { name: "Delivery", detail: "Partner apps vary by area", available: false },
    ],
    fastingFriendly: true,
    groupFriendly: false,
  },
  "sky-lounge": {
    menu: [
      { category: "Small plates", name: "Samosas & dips", priceEtb: 280 },
      { category: "Mains", name: "Grilled sea bass", priceEtb: 780 },
      { category: "Mains", name: "Rooftop burger", priceEtb: 520 },
      { category: "Cocktails", name: "Sunset spritz", priceEtb: 350, tags: ["signature"] },
      { category: "Cocktails", name: "Gin & tonic", priceEtb: 280 },
      { category: "Wine", name: "House wine (glass)", priceEtb: 320 },
    ],
    services: [
      { name: "Rooftop dining", detail: "Sunset priority seating", available: true },
      { name: "Bar & cocktails", detail: "Full cocktail menu until 02:00", available: true },
      { name: "Reservations", detail: "Recommended weekends", available: true },
      { name: "Private corner", detail: "Booths for 4–6", available: true },
      { name: "Valet parking", detail: "Hotel guests — ask reception", available: true },
    ],
    dressCode: "Smart casual — no sportswear on rooftop",
    groupFriendly: true,
  },
  "garden-cafe": {
    menu: [
      { category: "Coffee", name: "Garden macchiato", priceEtb: 55 },
      { category: "Brunch", name: "Full breakfast plate", priceEtb: 220 },
      { category: "Brunch", name: "Fasting platter", priceEtb: 165, tags: ["fasting-friendly"] },
      { category: "Juices", name: "Seasonal fresh juice", priceEtb: 80 },
      { category: "Pastries", name: "Daily bake", priceEtb: 70 },
    ],
    services: [
      { name: "Courtyard seating", detail: "Garden tables — best in dry season", available: true },
      { name: "Brunch service", detail: "Sat–Sun 09:00–14:00", available: true },
      { name: "Private hire", detail: "Small events up to 30 guests", available: true },
      { name: "Takeaway", detail: "Coffee only", available: true },
    ],
    vibe: {
      atmosphere: "Hidden walled garden — quiet escape",
      bestFor: ["Brunch", "Dates", "Reading", "Small groups"],
    },
    fastingFriendly: true,
  },
  "national-museum": {
    menu: [
      { category: "Tickets", name: "Adult entry", priceEtb: 250 },
      { category: "Tickets", name: "Student / local ID", priceEtb: 100 },
      { category: "Tickets", name: "Children under 12", priceEtb: 50 },
      { category: "Extras", name: "Guided tour (1 hr)", priceEtb: 200 },
      { category: "Extras", name: "Lucy gallery audio guide", priceEtb: 80 },
      { category: "Café", name: "Museum café sandwich", priceEtb: 120 },
      { category: "Shop", name: "Souvenir coffee & gifts", priceEtb: 60 },
    ],
    services: [
      { name: "Exhibitions", detail: "Lucy, ethnographic & art halls", available: true },
      { name: "Guided tours", detail: "English & Amharic — book at desk", available: true },
      { name: "Gift shop", detail: "Books, replicas, postcards", available: true },
      { name: "Museum café", detail: "Light lunch & coffee", available: true },
      { name: "Parking", detail: "Street parking nearby", available: true },
      { name: "Accessibility", detail: "Main galleries street-level", available: true },
    ],
    menuNote: "Closed Monday. Last entry 16:30.",
    goodToKnow: ["Allow 2–3 hours for full visit", "Photography rules vary by gallery"],
  },
  "entoto-park": {
    menu: [
      { category: "Entry", name: "Park day pass", priceEtb: 50 },
      { category: "Activities", name: "Horse riding (30 min)", priceEtb: 350 },
      { category: "Activities", name: "Zipline session", priceEtb: 400 },
      { category: "Food", name: "Picnic kit (basic)", priceEtb: 280 },
      { category: "Food", name: "Park restaurant platter", priceEtb: 450 },
      { category: "Drinks", name: "Coffee at viewpoint kiosk", priceEtb: 45 },
    ],
    services: [
      { name: "Walking trails", detail: "Marked paths & forest loops", available: true },
      { name: "Viewpoints", detail: "City panorama on clear days", available: true },
      { name: "Adventure activities", detail: "Zipline, horses — weekend queues", available: true },
      { name: "On-site restaurant", detail: "Casual meals near entrance", available: true },
      { name: "Event grounds", detail: "Concerts & festivals seasonally", available: true },
    ],
    goodToKnow: ["Best views before 11:00 or after 16:00", "Wear layers — hill can be cool"],
  },
  "merkato-spice": {
    menu: [
      { category: "Spices", name: "Berbere (per kg)", priceEtb: 180 },
      { category: "Spices", name: "Mitmita (per 100g)", priceEtb: 45 },
      { category: "Coffee", name: "Green coffee (unroasted)", priceEtb: 120 },
      { category: "Food stalls", name: "Street snack plate", priceEtb: 80 },
      { category: "Food stalls", name: "Fresh juice", priceEtb: 40 },
      { category: "Textiles", name: "Cotton shawl (bargain)", priceEtb: 250 },
    ],
    services: [
      {
        name: "Spice vendors",
        detail: "Hundreds of stalls — scout guide recommended",
        available: true,
      },
      { name: "Coffee sourcing", detail: "Green & roasted beans", available: true },
      { name: "Textiles & goods", detail: "Fabric, baskets, household items", available: true },
      { name: "Street food", detail: "Try with reputable stall scouts", available: true },
      { name: "Bargaining", detail: "Expected — start below asking price", available: true },
    ],
    menuNote: "Prices vary by stall. Go with a scout for tricky navigation.",
    goodToKnow: ["Keep valuables secure in crowds", "Morning is less crowded than afternoon"],
  },
  tomoca: {
    menu: [
      { category: "Coffee", name: "Macchiato (standing)", priceEtb: 35 },
      { category: "Coffee", name: "Dark roast cup", priceEtb: 40 },
      { category: "Pastries", name: "Dabo (bread roll)", priceEtb: 25 },
      { category: "Pastries", name: "Biscotti pack", priceEtb: 55 },
    ],
    services: [
      { name: "Historic roastery", detail: "Standing bar since 1953", available: true },
      { name: "Retail beans", detail: "Packed coffee to take home", available: true },
      { name: "Quick service", detail: "In-and-out — no table service", available: true },
    ],
    vibe: {
      crowd: "Packed — locals & tourists",
      atmosphere: "Historic Piazza institution",
      bestFor: ["Coffee purists", "Quick stop", "Culture"],
    },
  },
  "addis-university-cafe": {
    menu: [
      { category: "Coffee", name: "Macchiato", priceEtb: 35 },
      { category: "Coffee", name: "Tea", priceEtb: 25 },
      { category: "Meals", name: "Student lunch platter", priceEtb: 95 },
      { category: "Meals", name: "Fasting plate", priceEtb: 75, tags: ["fasting-friendly"] },
      { category: "Snacks", name: "Samosa (2 pcs)", priceEtb: 30 },
    ],
    services: [
      { name: "Study space", detail: "Upstairs room — quiet hours 14:00–17:00", available: true },
      { name: "Wi‑Fi", detail: "Student-friendly — password at counter", available: true },
      { name: "Affordable meals", detail: "Daily lunch specials", available: true },
      { name: "Group tables", detail: "Project meetups welcome", available: true },
    ],
    fastingFriendly: true,
  },
  "sheraton-lounge": {
    menu: [
      { category: "Starters", name: "Soup du jour", priceEtb: 280 },
      { category: "Mains", name: "Filet with seasonal vegetables", priceEtb: 1450 },
      { category: "Mains", name: "Ethiopian tasting trio", priceEtb: 980 },
      { category: "Mains", name: "Pasta of the day", priceEtb: 620 },
      { category: "Cocktails", name: "Signature old fashioned", priceEtb: 420 },
      { category: "Wine", name: "Premium wine selection", priceEtb: 380 },
      { category: "Desserts", name: "Chocolate fondant", priceEtb: 320 },
    ],
    services: [
      { name: "Fine dining", detail: "Full service lunch & dinner", available: true },
      { name: "Lounge bar", detail: "Cocktails & light bites", available: true },
      { name: "Live piano", detail: "Fri–Sat evenings", available: true },
      { name: "Room service", detail: "Hotel guests 24/7", available: true },
      { name: "Business meetings", detail: "Private salon on request", available: true },
      { name: "Valet", detail: "Hotel parking", available: true },
    ],
    dressCode: "Smart casual — jacket appreciated evenings",
    groupFriendly: true,
  },
  "jazz-night": {
    menu: [
      { category: "Entry", name: "General admission", priceEtb: 500 },
      {
        category: "Entry",
        name: "Reserved table (2)",
        description: "Includes one drink",
        priceEtb: 850,
      },
      { category: "Drinks", name: "Cocktails", priceEtb: 280 },
      { category: "Drinks", name: "Wine by glass", priceEtb: 320 },
      { category: "Food", name: "Light platter", priceEtb: 350 },
    ],
    services: [
      { name: "Live jazz", detail: "Ethio-jazz tribute performances", available: true },
      { name: "Table service", detail: "Limited seating — arrive by 19:30", available: true },
      { name: "Bar", detail: "Full bar until close", available: true },
      { name: "Coat check", detail: "Basement venue — Ghion Hotel", available: true },
    ],
    menuNote: "Doors 20:00. Cash or TeleBirr at door.",
    goodToKnow: ["Entrance through Ghion Hotel basement", "No re-entry after 22:00"],
  },
  "rooftop-mix": {
    menu: [
      { category: "Entry", name: "General admission", priceEtb: 300 },
      { category: "Entry", name: "VIP terrace", description: "Fast lane + drink", priceEtb: 550 },
      { category: "Drinks", name: "Cocktails", priceEtb: 250 },
      { category: "Drinks", name: "Beer", priceEtb: 90 },
      { category: "Food", name: "Slider trio", priceEtb: 280 },
    ],
    services: [
      { name: "DJ sets", detail: "Sunset to midnight sessions", available: true },
      { name: "Rooftop terrace", detail: "Skyline views — arrive before sunset", available: true },
      { name: "VIP area", detail: "Reserved couches", available: true },
      { name: "Security check", detail: "ID may be requested", available: true },
    ],
    goodToKnow: ["Saturday peak — Uber drop at Medhanealem", "Weather may move party indoors"],
  },
};
