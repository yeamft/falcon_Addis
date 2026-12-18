import { a as useQuery } from "../_libs/tanstack__react-query.mjs";
import { apiClient } from "./router-WmYntewz.mjs";
import { s as spendBand, j as priceLevelFromPrices, d as categoryToType } from "./pricing-aQ8NG905.mjs";
const placeOne = "/assets/place-1-BqTtV8FH.jpg";
const placeTwo = "/assets/place-2-BiMI5phu.jpg";
const placeThree = "/assets/place-3-M7W7Jyra.jpg";
const placeFour = "/assets/place-4-BF1wYx4m.jpg";
const eventOne = "/assets/event-1-CsZBBHyS.jpg";
const cp1 = "/assets/checkpoint-1-J4vinrXN.jpg";
const cp2 = "/assets/checkpoint-2-DSv1HEmx.jpg";
const cp3 = "/assets/checkpoint-3-B9N9bSWD.jpg";
function demoPrices(placeId, prices) {
  return prices.map((p, i) => ({
    id: `demo-${placeId}-${i}`,
    placeId,
    currency: "ETB",
    audience: "all",
    isOptional: false,
    verificationStatus: "unverified",
    isStale: false,
    source: "admin",
    notes: "Sample price for the demo.",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...p
  }));
}
function demo({ demoPrices: prices, ...d }) {
  const structured = demoPrices(d.id, prices);
  return {
    gallery: [d.image],
    priceLevel: priceLevelFromPrices(structured) ?? 2,
    priceIsGuess: priceLevelFromPrices(structured) === null && structured.length === 0,
    isOpen: true,
    hours: "08:00 – 22:00",
    verifiedAgo: "Demo listing",
    scoutVerified: false,
    difficulty: "easy",
    crowd: "lively",
    description: d.tagline,
    nearestLandmark: d.neighborhood,
    walkFromLandmark: "Ask locally or use in-app navigation",
    checkpoints: [],
    ...d,
    prices: structured
  };
}
const demoDestinations = [
  // Eat & drink
  demo({
    id: "demo-mesob-kitchen",
    type: "restaurant",
    name: "Mesob Kitchen",
    tagline: "Shared platters of tibs, shiro and fresh injera",
    neighborhood: "Piazza",
    cuisine: "Ethiopian",
    image: placeFour,
    rating: 4.5,
    reviewCount: 214,
    lat: 9.0335,
    lng: 38.7505,
    tags: ["groups", "fasting-friendly", "local"],
    demoPrices: [
      {
        label: "Average meal",
        pricingType: "MENU_BASED",
        minPrice: 250,
        maxPrice: 500,
        unit: "person"
      }
    ]
  }),
  demo({
    id: "demo-shiro-corner",
    type: "restaurant",
    name: "Shiro Corner",
    tagline: "Cheap, filling fasting food near the university",
    neighborhood: "4 Kilo",
    cuisine: "Ethiopian",
    image: placeOne,
    rating: 4.3,
    reviewCount: 98,
    lat: 9.0412,
    lng: 38.7618,
    tags: ["fasting-friendly", "budget", "quick"],
    hours: "07:00 – 21:00",
    demoPrices: [
      {
        label: "Shiro with injera",
        pricingType: "FIXED",
        minPrice: 150,
        maxPrice: 150,
        unit: "person"
      }
    ]
  }),
  demo({
    id: "demo-sarbet-grill",
    type: "restaurant",
    name: "Sarbet Grill House",
    tagline: "Charcoal-grilled meat and a lively evening terrace",
    neighborhood: "Sarbet",
    cuisine: "Grill",
    image: placeThree,
    rating: 4.4,
    reviewCount: 167,
    lat: 8.9985,
    lng: 38.7428,
    tags: ["groups", "date night", "terrace"],
    hours: "12:00 – 23:30",
    demoPrices: [
      {
        label: "Dinner",
        pricingType: "RANGE",
        minPrice: 450,
        maxPrice: 950,
        unit: "person",
        weekendMinPrice: 550,
        weekendMaxPrice: 1100
      }
    ]
  }),
  demo({
    id: "demo-buna-bet",
    type: "cafe",
    name: "Buna Bet Café",
    tagline: "Traditional coffee ceremony with popcorn and incense",
    neighborhood: "Sarbet",
    image: placeTwo,
    rating: 4.6,
    reviewCount: 143,
    lat: 8.9962,
    lng: 38.7461,
    tags: ["coffee", "traditional", "quiet"],
    hours: "07:00 – 20:00",
    demoPrices: [
      {
        label: "Coffee ceremony",
        pricingType: "MENU_BASED",
        minPrice: 50,
        maxPrice: 150,
        unit: "person"
      }
    ]
  }),
  demo({
    id: "demo-rooftop-macchiato",
    type: "cafe",
    name: "Rooftop Macchiato",
    tagline: "City views, fast wifi and good pastries",
    neighborhood: "Mexico",
    image: placeTwo,
    rating: 4.2,
    reviewCount: 76,
    lat: 9.0098,
    lng: 38.7469,
    tags: ["wifi", "rooftop", "breakfast"],
    demoPrices: [
      {
        label: "Coffee and a pastry",
        pricingType: "MENU_BASED",
        minPrice: 90,
        maxPrice: 220,
        unit: "person"
      }
    ]
  }),
  // Stay
  demo({
    id: "demo-entoto-ridge-lodge",
    type: "hotel",
    name: "Entoto Ridge Lodge",
    tagline: "Quiet eco-lodge in the eucalyptus hills above the city",
    neighborhood: "Entoto",
    image: cp1,
    rating: 4.6,
    reviewCount: 58,
    lat: 9.0835,
    lng: 38.7612,
    tags: ["hotel", "nature", "quiet"],
    hours: "Check-in from 14:00",
    demoPrices: [
      {
        label: "Double room",
        pricingType: "PER_NIGHT",
        minPrice: 4500,
        maxPrice: 7e3,
        unit: "night"
      },
      {
        label: "Breakfast",
        pricingType: "PER_PERSON",
        minPrice: 250,
        maxPrice: 250,
        unit: "person",
        isOptional: true
      }
    ]
  }),
  demo({
    id: "demo-bole-business-hotel",
    type: "hotel",
    name: "Bole Business Hotel",
    tagline: "Five minutes from the airport, with a gym and meeting rooms",
    neighborhood: "Bole",
    image: placeThree,
    rating: 4.1,
    reviewCount: 132,
    lat: 8.9889,
    lng: 38.7954,
    tags: ["hotel", "wifi", "airport"],
    hours: "Open 24 hours",
    demoPrices: [
      {
        label: "Standard room",
        pricingType: "PER_NIGHT",
        minPrice: 6e3,
        maxPrice: 9500,
        unit: "night"
      }
    ]
  }),
  demo({
    id: "demo-garden-day-resort",
    type: "resort",
    name: "Garden Day Resort",
    tagline: "Pool, lawns and lunch — a full day out without leaving the city",
    neighborhood: "CMC",
    image: cp2,
    rating: 4.4,
    reviewCount: 89,
    lat: 9.0215,
    lng: 38.8452,
    tags: ["family", "pool", "weekend"],
    hours: "09:00 – 18:00",
    demoPrices: [
      {
        label: "Day pass",
        pricingType: "PER_PERSON",
        minPrice: 800,
        maxPrice: 800,
        unit: "person",
        audience: "adult"
      },
      {
        label: "Day pass",
        pricingType: "PER_PERSON",
        minPrice: 400,
        maxPrice: 400,
        unit: "person",
        audience: "child"
      },
      {
        label: "Lunch buffet",
        pricingType: "PER_PERSON",
        minPrice: 650,
        maxPrice: 650,
        unit: "person",
        isOptional: true
      }
    ]
  }),
  // Things to do
  demo({
    id: "demo-kazanchis-swim-club",
    type: "pool",
    name: "Kazanchis Swim Club",
    tagline: "Heated outdoor pool with lanes and a kids' area",
    neighborhood: "Kazanchis",
    image: cp3,
    rating: 4.2,
    reviewCount: 64,
    lat: 9.0154,
    lng: 38.7671,
    tags: ["pool", "family", "sport"],
    hours: "06:00 – 19:00",
    demoPrices: [
      {
        label: "Entrance",
        pricingType: "PER_PERSON",
        minPrice: 200,
        maxPrice: 200,
        unit: "person",
        audience: "adult"
      },
      {
        label: "Entrance",
        pricingType: "PER_PERSON",
        minPrice: 100,
        maxPrice: 100,
        unit: "person",
        audience: "child"
      }
    ]
  }),
  demo({
    id: "demo-riverside-park",
    type: "park",
    name: "Riverside Green Park",
    tagline: "Shaded walking paths, picnic lawns and a playground",
    neighborhood: "Bole",
    image: cp1,
    rating: 4.3,
    reviewCount: 120,
    lat: 9.0005,
    lng: 38.7801,
    tags: ["park", "nature", "family"],
    hours: "06:00 – 18:00",
    demoPrices: [
      {
        label: "Entrance",
        pricingType: "PER_PERSON",
        minPrice: 50,
        maxPrice: 50,
        unit: "person",
        audience: "adult"
      },
      {
        label: "Entrance",
        pricingType: "PER_PERSON",
        minPrice: 20,
        maxPrice: 20,
        unit: "person",
        audience: "child"
      }
    ]
  }),
  demo({
    id: "demo-heritage-museum",
    type: "museum",
    name: "Addis Heritage Museum",
    tagline: "Crafts, instruments and royal history across three floors",
    neighborhood: "Arat Kilo",
    image: cp3,
    rating: 4.5,
    reviewCount: 91,
    lat: 9.0336,
    lng: 38.7633,
    tags: ["museum", "history", "attraction"],
    hours: "09:00 – 17:00 · closed Mondays",
    demoPrices: [
      {
        label: "Entrance",
        pricingType: "FIXED",
        minPrice: 50,
        maxPrice: 50,
        unit: "person",
        audience: "local"
      },
      {
        label: "Entrance",
        pricingType: "FIXED",
        minPrice: 300,
        maxPrice: 300,
        unit: "person",
        audience: "foreign"
      },
      {
        label: "Guided tour",
        pricingType: "PER_GROUP",
        minPrice: 400,
        maxPrice: 400,
        unit: "group",
        groupSize: 8,
        isOptional: true
      }
    ]
  }),
  demo({
    id: "demo-city-viewpoint",
    type: "attraction",
    name: "City Viewpoint Trail",
    tagline: "Free hilltop walk with the best panorama of Addis",
    neighborhood: "Entoto",
    image: cp2,
    rating: 4.7,
    reviewCount: 203,
    lat: 9.0768,
    lng: 38.7536,
    tags: ["attraction", "nature", "free", "views"],
    hours: "Best 07:00 – 17:00",
    difficulty: "moderate",
    demoPrices: [
      { label: "Entrance", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "visit" }
    ]
  }),
  demo({
    id: "demo-game-zone",
    type: "entertainment",
    name: "Game Zone Megenagna",
    tagline: "Bowling, arcade games and VR for groups",
    neighborhood: "Megenagna",
    image: eventOne,
    rating: 4.1,
    reviewCount: 87,
    lat: 9.0205,
    lng: 38.8021,
    tags: ["games", "groups", "indoor"],
    hours: "10:00 – 23:00",
    demoPrices: [
      { label: "Games", pricingType: "PER_HOUR", minPrice: 150, maxPrice: 250, unit: "person" }
    ]
  }),
  demo({
    id: "demo-piazza-cinema",
    type: "entertainment",
    name: "Piazza Cinema",
    tagline: "Classic cinema showing Amharic and international films",
    neighborhood: "Piazza",
    image: placeFour,
    rating: 4,
    reviewCount: 112,
    lat: 9.0349,
    lng: 38.7521,
    tags: ["cinema", "indoor", "date night"],
    hours: "Shows 14:00, 17:00, 20:00",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 150, maxPrice: 250, unit: "person" }
    ]
  }),
  demo({
    id: "demo-shola-market",
    type: "market",
    name: "Shola Fresh Market",
    tagline: "Spices, fruit and butter — a lively local market",
    neighborhood: "Megenagna",
    image: placeOne,
    rating: 4.2,
    reviewCount: 74,
    lat: 9.0163,
    lng: 38.8105,
    tags: ["market", "shopping", "local", "free"],
    hours: "07:00 – 19:00",
    demoPrices: [
      { label: "Entrance", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "visit" }
    ]
  })
];
const demoEvents = [
  demo({
    id: "demo-craft-fair",
    type: "event",
    name: "Saturday Craft Fair",
    tagline: "Handmade baskets, jewellery and textiles from local makers",
    neighborhood: "Kazanchis",
    image: placeOne,
    rating: 4.5,
    reviewCount: 41,
    lat: 9.0139,
    lng: 38.7655,
    tags: ["market", "saturday", "family"],
    hours: "10:00 – 17:00",
    eventDate: "Sat · 10:00",
    eventPrice: "100 ETB",
    demoPrices: [
      { label: "Entry", pricingType: "FIXED", minPrice: 100, maxPrice: 100, unit: "person" }
    ]
  }),
  demo({
    id: "demo-comedy-night",
    type: "event",
    name: "Ethio Comedy Night",
    tagline: "Stand-up in Amharic and English from rising comedians",
    neighborhood: "Bole",
    image: eventOne,
    rating: 4.6,
    reviewCount: 52,
    lat: 8.9951,
    lng: 38.7889,
    tags: ["comedy", "nightlife", "friday"],
    hours: "Doors 19:30",
    eventDate: "Fri · 20:00",
    eventPrice: "350 ETB",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 350, maxPrice: 350, unit: "person" }
    ]
  }),
  demo({
    id: "demo-azmari-night",
    type: "event",
    name: "Azmari Night at Fendika Corner",
    tagline: "Masinko, krar and call-and-response singing until late",
    neighborhood: "Kazanchis",
    image: eventOne,
    rating: 4.8,
    reviewCount: 96,
    lat: 9.0127,
    lng: 38.7665,
    tags: ["live music", "azmari", "tonight"],
    eventDate: "Tonight · 21:00",
    eventPrice: "250 ETB",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 250, maxPrice: 250, unit: "person" }
    ]
  }),
  demo({
    id: "demo-vinyl-club",
    type: "event",
    name: "Vinyl Club: Ethio-Groove Classics",
    tagline: "DJs spinning 70s Ethiopian funk and soul records",
    neighborhood: "Bole",
    image: placeThree,
    rating: 4.4,
    reviewCount: 38,
    lat: 8.9962,
    lng: 38.7861,
    tags: ["dj", "nightlife"],
    eventDate: "Fri · 22:00",
    eventPrice: "400 ETB",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 400, maxPrice: 400, unit: "person" }
    ]
  }),
  demo({
    id: "demo-open-mic",
    type: "event",
    name: "Open Mic Comedy Hour",
    tagline: "New comics try out five-minute sets — bilingual",
    neighborhood: "Piazza",
    image: eventOne,
    rating: 4.2,
    reviewCount: 19,
    lat: 9.0335,
    lng: 38.7525,
    tags: ["comedy", "stand-up"],
    eventDate: "Thu · 19:30",
    eventPrice: "Free",
    demoPrices: [{ label: "Entry", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "person" }]
  }),
  demo({
    id: "demo-photo-exhibit",
    type: "event",
    name: "Faces of Addis Photo Exhibition",
    tagline: "Portraits of the city's traders, drivers and dancers",
    neighborhood: "Arat Kilo",
    image: placeTwo,
    rating: 4.6,
    reviewCount: 44,
    lat: 9.0336,
    lng: 38.7631,
    tags: ["exhibition", "art", "culture"],
    eventDate: "Wed · 10:00",
    eventPrice: "Free",
    demoPrices: [{ label: "Entry", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "person" }]
  }),
  demo({
    id: "demo-poetry-jazz",
    type: "event",
    name: "Poetry & Jazz Evening",
    tagline: "Amharic poetry read over a live jazz trio",
    neighborhood: "Piazza",
    image: eventOne,
    rating: 4.7,
    reviewCount: 61,
    lat: 9.0329,
    lng: 38.7514,
    tags: ["poetry", "culture"],
    eventDate: "Sat · 18:30",
    eventPrice: "200 ETB",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 200, maxPrice: 200, unit: "person" }
    ]
  }),
  demo({
    id: "demo-sunday-market",
    type: "event",
    name: "Sunday Farmers' Market",
    tagline: "Fresh produce, honey, spices and coffee beans direct from farms",
    neighborhood: "Old Airport",
    image: placeFour,
    rating: 4.5,
    reviewCount: 73,
    lat: 8.989,
    lng: 38.7351,
    tags: ["market", "family", "sunday"],
    eventDate: "Sun · 08:00",
    eventPrice: "Free",
    demoPrices: [{ label: "Entry", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "person" }]
  }),
  demo({
    id: "demo-bunna-tasting",
    type: "event",
    name: "Coffee Ceremony & Tasting",
    tagline: "Learn the three rounds of a traditional bunna ceremony",
    neighborhood: "Bole",
    image: placeOne,
    rating: 4.8,
    reviewCount: 57,
    lat: 8.9979,
    lng: 38.7891,
    tags: ["coffee ceremony", "food", "tasting"],
    eventDate: "Sat · 15:00",
    eventPrice: "300 ETB",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 300, maxPrice: 300, unit: "person" }
    ]
  }),
  demo({
    id: "demo-street-food",
    type: "event",
    name: "Street Food Night",
    tagline: "Sambusa, kitfo sliders and fasting dishes from 20 stalls",
    neighborhood: "Kazanchis",
    image: placeTwo,
    rating: 4.3,
    reviewCount: 88,
    lat: 9.0145,
    lng: 38.7671,
    tags: ["food", "late night"],
    eventDate: "Fri · 18:00",
    eventPrice: "50 ETB",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 50, maxPrice: 50, unit: "person" }
    ]
  }),
  demo({
    id: "demo-entoto-run",
    type: "event",
    name: "Entoto Morning Run",
    tagline: "Group 10 km trail run with pacers for every level",
    neighborhood: "Entoto",
    image: cp2,
    rating: 4.6,
    reviewCount: 34,
    lat: 9.088,
    lng: 38.76,
    tags: ["run", "sports", "hike"],
    eventDate: "Sun · 06:30",
    eventPrice: "150 ETB",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 150, maxPrice: 150, unit: "person" }
    ]
  }),
  demo({
    id: "demo-football-screen",
    type: "event",
    name: "Big Match Screening",
    tagline: "Premier League on a giant screen with the supporters' club",
    neighborhood: "Bole",
    image: placeThree,
    rating: 4.1,
    reviewCount: 27,
    lat: 8.9945,
    lng: 38.788,
    tags: ["football", "sports"],
    eventDate: "Sat · 21:00",
    eventPrice: "100 ETB",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 100, maxPrice: 100, unit: "person" }
    ]
  }),
  demo({
    id: "demo-kids-theatre",
    type: "event",
    name: "Kids' Puppet Theatre",
    tagline: "Ethiopian folk tales told with puppets — ages 4 to 10",
    neighborhood: "Sidist Kilo",
    image: cp1,
    rating: 4.7,
    reviewCount: 29,
    lat: 9.042,
    lng: 38.7617,
    tags: ["kids", "family", "puppets"],
    eventDate: "Sun · 11:00",
    eventPrice: "80 ETB",
    demoPrices: [
      { label: "Ticket", pricingType: "FIXED", minPrice: 80, maxPrice: 80, unit: "person" }
    ]
  }),
  demo({
    id: "demo-film-night",
    type: "event",
    name: "Outdoor Film Night",
    tagline: "Classic Ethiopian cinema under the stars, bring a blanket",
    neighborhood: "Arat Kilo",
    image: cp3,
    rating: 4.4,
    reviewCount: 22,
    lat: 9.0344,
    lng: 38.764,
    tags: ["film", "culture"],
    eventDate: "Thu · 19:00",
    eventPrice: "Free",
    demoPrices: [{ label: "Entry", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "person" }]
  })
];
const baseCheckpoints = [
  {
    id: "c1",
    title: "Start at Edna Mall",
    instruction: "Face Dashen Bank with Edna Mall behind you.",
    instructionAm: "ኢድና ሞል በጀትባው ዳሽን ባንክ ይመልከቱ።",
    landmark: "Edna Mall, Bole",
    image: cp1
  },
  {
    id: "c2",
    title: "Walk down the side street",
    instruction: "Take the small road beside Dashen Bank, past the kiosks.",
    instructionAm: "ዳሽን ባንክ ያለፍኩትን ትንሽ መንገድ ይዘው ይሂዱ።",
    landmark: "Antika shop on your left",
    image: cp2
  },
  {
    id: "c3",
    title: "Wooden door, you're here",
    instruction: "Look for the wooden door with the red sign — that's the entrance.",
    instructionAm: "ቀይ ምልክት ያለውን የእንጨት በር ይፈልጉ።",
    landmark: "Hand-painted Restaurant sign",
    image: cp3
  }
];
const destinations = [
  {
    id: "yod-abyssinia",
    type: "restaurant",
    name: "Yod Abyssinia",
    tagline: "Cultural Ethiopian dining with live azmari music",
    neighborhood: "Bole",
    cuisine: "Ethiopian",
    image: placeOne,
    gallery: [placeOne, placeThree, cp3],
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
    description: "A beloved cultural spot where injera comes with stories. Live azmari music every night, generous shared platters, and warm wooden interiors.",
    nearestLandmark: "Edna Mall",
    walkFromLandmark: "4 min walk",
    lat: 8.9973,
    lng: 38.787,
    checkpoints: baseCheckpoints
  },
  {
    id: "kaldis-bole",
    type: "cafe",
    name: "Kaldi's Coffee",
    tagline: "Specialty Ethiopian coffee, always reliable",
    neighborhood: "Bole",
    image: placeTwo,
    gallery: [placeTwo, cp2],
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
    description: "The most consistent specialty coffee in Bole. Roast-of-the-day macchiatos, fast wifi, and a quiet upstairs corner most people miss.",
    nearestLandmark: "Friendship Mall",
    walkFromLandmark: "2 min walk",
    lat: 8.9946,
    lng: 38.7903,
    checkpoints: baseCheckpoints.slice(0, 2)
  },
  {
    id: "sky-lounge",
    type: "restaurant",
    name: "Sky Lounge",
    tagline: "Rooftop sunset views over the city",
    neighborhood: "Kazanchis",
    cuisine: "International",
    image: placeThree,
    gallery: [placeThree, cp1],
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
    description: "Take the unmarked elevator to the 12th floor. The entrance is behind the hotel reception — easy to miss without help.",
    nearestLandmark: "Radisson Blu",
    walkFromLandmark: "Inside the building",
    lat: 9.0132,
    lng: 38.761,
    checkpoints: baseCheckpoints
  },
  {
    id: "garden-cafe",
    type: "cafe",
    name: "The Garden",
    tagline: "Hidden courtyard café behind a quiet gate",
    neighborhood: "Kazanchis",
    image: placeFour,
    gallery: [placeFour, cp2],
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
    description: "A walled garden you'd never guess existed. The gate is unmarked — look for the bougainvillea spilling over a low wall.",
    nearestLandmark: "Italian Embassy",
    walkFromLandmark: "6 min walk",
    lat: 9.0178,
    lng: 38.7592,
    checkpoints: baseCheckpoints
  },
  {
    id: "national-museum",
    type: "museum",
    name: "National Museum",
    tagline: "Lucy, ancient history, and Ethiopian heritage",
    neighborhood: "Piazza",
    cuisine: "Museum",
    image: placeThree,
    gallery: [placeThree, placeOne],
    rating: 4.5,
    reviewCount: 2100,
    priceLevel: 1,
    isOpen: true,
    hours: "08:30 – 17:00",
    verifiedAgo: "2 days ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "quiet",
    tags: ["museum", "history", "attraction"],
    description: "Home of Lucy and Ethiopia's archaeological treasures. Quiet galleries, helpful guides.",
    nearestLandmark: "Meskel Square",
    walkFromLandmark: "12 min walk",
    lat: 9.038,
    lng: 38.758,
    checkpoints: baseCheckpoints.slice(0, 2)
  },
  {
    id: "entoto-park",
    type: "park",
    name: "Entoto Park",
    tagline: "Forest trails and city views from the hills",
    neighborhood: "Entoto",
    image: placeFour,
    gallery: [placeFour, cp1],
    rating: 4.6,
    reviewCount: 890,
    priceLevel: 2,
    isOpen: true,
    hours: "06:00 – 20:00",
    verifiedAgo: "1 day ago",
    scoutVerified: true,
    difficulty: "moderate",
    crowd: "lively",
    tags: ["park", "nature", "attraction"],
    description: "Eucalyptus forest walks with panoramic views over Addis. Best on clear mornings.",
    nearestLandmark: "Entoto Maryam",
    walkFromLandmark: "Shuttle or taxi",
    lat: 9.08,
    lng: 38.74,
    checkpoints: baseCheckpoints
  },
  {
    id: "merkato-spice",
    type: "market",
    name: "Merkato Spice Market",
    tagline: "Africa's largest open market — spices, textiles, everything",
    neighborhood: "Merkato",
    image: placeTwo,
    gallery: [placeTwo],
    rating: 4.3,
    reviewCount: 456,
    priceLevel: 1,
    isOpen: true,
    hours: "07:00 – 18:00",
    verifiedAgo: "Today",
    scoutVerified: true,
    difficulty: "tricky",
    crowd: "packed",
    tags: ["market", "shopping", "local"],
    description: "Navigate with a scout — easy to get turned around. Incredible berbere and coffee stalls.",
    nearestLandmark: "Merkato bus station",
    walkFromLandmark: "5 min walk",
    lat: 9.03,
    lng: 38.735,
    checkpoints: baseCheckpoints
  },
  {
    id: "tomoca",
    type: "cafe",
    name: "Tomoca Coffee",
    tagline: "Historic Piazza roaster since 1953",
    neighborhood: "Piazza",
    image: placeTwo,
    gallery: [placeTwo, cp2],
    rating: 4.8,
    reviewCount: 3200,
    priceLevel: 1,
    isOpen: true,
    hours: "06:00 – 21:00",
    verifiedAgo: "5 hours ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "packed",
    tags: ["coffee", "historic"],
    description: "Standing-room-only macchiato bar. The smell alone is worth the trip.",
    nearestLandmark: "Piazza roundabout",
    walkFromLandmark: "1 min walk",
    lat: 9.034,
    lng: 38.752,
    checkpoints: baseCheckpoints.slice(0, 2)
  },
  {
    id: "addis-university-cafe",
    type: "cafe",
    name: "4 Kilo Campus Café",
    tagline: "Student-friendly study spot near the university",
    neighborhood: "4 Kilo",
    image: placeOne,
    gallery: [placeOne],
    rating: 4.2,
    reviewCount: 412,
    priceLevel: 1,
    isOpen: true,
    hours: "07:00 – 22:00",
    verifiedAgo: "3 days ago",
    scoutVerified: false,
    difficulty: "easy",
    crowd: "lively",
    tags: ["wifi", "study", "university"],
    description: "Quiet upstairs room, reliable wifi, affordable lunch platters.",
    nearestLandmark: "Addis Ababa University",
    walkFromLandmark: "3 min walk",
    lat: 9.04,
    lng: 38.762,
    checkpoints: baseCheckpoints.slice(0, 2)
  },
  {
    id: "sheraton-lounge",
    type: "hotel",
    name: "Sheraton Addis Lounge",
    tagline: "Upscale hotel dining and cocktails",
    neighborhood: "Kazanchis",
    cuisine: "International",
    image: placeThree,
    gallery: [placeThree],
    rating: 4.5,
    reviewCount: 678,
    priceLevel: 4,
    isOpen: true,
    hours: "12:00 – 01:00",
    verifiedAgo: "1 week ago",
    scoutVerified: true,
    difficulty: "easy",
    crowd: "quiet",
    tags: ["hotel", "cocktails", "date night"],
    description: "Polished hotel lounge with live piano weekends. Dress smart-casual.",
    nearestLandmark: "Sheraton Addis",
    walkFromLandmark: "Lobby level",
    lat: 9.012,
    lng: 38.765,
    checkpoints: baseCheckpoints.slice(0, 2)
  },
  ...demoDestinations
];
const events = [
  {
    id: "jazz-night",
    type: "event",
    name: "Mulatu Astatke Tribute Night",
    tagline: "Ethio-jazz live at African Jazz Village",
    neighborhood: "Hilton District",
    image: eventOne,
    gallery: [eventOne, placeThree],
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
    description: "An intimate tribute to the father of Ethio-jazz. Limited seating — arrive by 19:30. The entrance is through the Ghion Hotel basement.",
    nearestLandmark: "Ghion Hotel",
    walkFromLandmark: "Hotel basement",
    lat: 9.0206,
    lng: 38.7617,
    checkpoints: baseCheckpoints,
    eventDate: "Tonight · 20:00",
    eventPrice: "500 ETB"
  },
  {
    id: "rooftop-mix",
    type: "event",
    name: "Sunset Rooftop Sessions",
    tagline: "DJ Rophnan b2b local talent",
    neighborhood: "Bole",
    image: placeThree,
    gallery: [placeThree],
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
    eventPrice: "300 ETB"
  },
  ...demoEvents
];
const allItems = [...destinations, ...events];
function getById(id) {
  return allItems.find((d) => d.id === id);
}
const quickCategories = [
  {
    id: "restaurants",
    label: "Restaurants",
    chip: "Restaurants",
    tone: "tan",
    icon: "utensils"
  },
  { id: "hotels", label: "Hotels", chip: "Hotels", tone: "tan", icon: "hotel" },
  {
    id: "attractions",
    label: "Attractions",
    chip: "Attractions",
    tone: "green",
    icon: "landmark"
  },
  { id: "coffee", label: "Coffee", chip: "Cafés", tone: "tan", icon: "coffee" },
  { id: "parks", label: "Parks", chip: "Parks", tone: "green", icon: "trees" },
  { id: "nightlife", label: "Nightlife", chip: "Nightlife", tone: "brown", icon: "moon" },
  { id: "markets", label: "Markets", chip: "Markets", tone: "brown", icon: "store" },
  { id: "pools", label: "Pools & resorts", chip: "Pools", tone: "green", icon: "waves" },
  {
    id: "fun",
    label: "Fun & games",
    chip: "Entertainment",
    tone: "brown",
    icon: "gamepad"
  },
  { id: "tours", label: "Tours", chip: "Tours", tone: "tan", icon: "map" }
];
const neighborhoods = [
  { name: "Bole", count: 124, vibe: "Modern, walkable", lat: 8.995, lng: 38.79 },
  { name: "Kazanchis", count: 67, vibe: "Quiet, hidden gems", lat: 9.015, lng: 38.76 },
  { name: "Piazza", count: 89, vibe: "Historic, lively", lat: 9.03, lng: 38.75 },
  { name: "4 Kilo", count: 72, vibe: "Universities, cafes", lat: 9.04, lng: 38.76 },
  { name: "Sarbet", count: 45, vibe: "Local, authentic", lat: 8.98, lng: 38.74 },
  { name: "CMC", count: 38, vibe: "Family, residential", lat: 8.99, lng: 38.81 },
  { name: "Mexico", count: 56, vibe: "Busy, transit hub", lat: 9.01, lng: 38.8 },
  { name: "Megenagna", count: 61, vibe: "Commercial, lively", lat: 9.02, lng: 38.82 },
  { name: "Hilton District", count: 41, vibe: "Hotels, nightlife", lat: 9.02, lng: 38.76 }
];
const VERIFIED_WITHIN_MS = 90 * 24 * 3600 * 1e3;
function recentlyVerified(d) {
  if (d.lastVerifiedAt)
    return Date.now() - new Date(d.lastVerifiedAt).getTime() < VERIFIED_WITHIN_MS;
  return ["hour", "Today", "1 day ago", "5 hours ago"].some((v) => d.verifiedAgo.includes(v));
}
function filterDestinations(items, opts) {
  const q = (opts.query ?? "").trim().toLowerCase();
  const quick = quickCategories.find((c) => c.id === opts.quickCategory);
  const effectiveChip = quick?.chip ?? opts.chip;
  return items.filter((d) => {
    if (opts.neighborhood && d.neighborhood !== opts.neighborhood) return false;
    if (opts.openNow && !d.isOpen) return false;
    if (opts.priceLevel && spendBand(d) !== opts.priceLevel) return false;
    if (opts.cashOnly && spendBand(d) !== 1) return false;
    if (opts.vibe && d.crowd !== opts.vibe) return false;
    if (opts.goodFor && !d.goodFor?.includes(opts.goodFor)) return false;
    if (opts.recentlyVerified && !recentlyVerified(d)) return false;
    if (q) {
      const hay = [d.name, d.tagline, d.neighborhood, ...d.tags].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    switch (effectiveChip) {
      case "Restaurants":
        return d.type === "restaurant";
      case "Cafés":
        return d.type === "cafe";
      case "Events":
        return d.type === "event";
      case "Hidden gems":
        return d.difficulty === "tricky";
      case "Open now":
        return d.isOpen;
      case "Hotels":
        return d.type === "hotel" || d.type === "resort" || d.tags.includes("hotel");
      case "Attractions":
        return d.type === "museum" || d.type === "attraction" || d.tags.some((t) => ["museum", "attraction", "historic"].includes(t));
      case "Parks":
        return d.type === "park" || d.tags.includes("park") || d.tags.includes("nature");
      case "Nightlife":
        return d.tags.some((t) => ["live music", "dj", "rooftop", "cocktails"].includes(t));
      case "Markets":
        return d.type === "market" || d.tags.includes("market") || d.tags.includes("shopping");
      case "Pools":
        return d.type === "pool" || d.type === "resort" || d.tags.includes("pool");
      case "Entertainment":
        return d.type === "entertainment";
      case "Tours":
        return d.scoutVerified && d.difficulty !== "easy";
      default:
        return effectiveChip !== "Events";
    }
  });
}
const ICON = {
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  bed: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
  trees: '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
  landmark: '<path d="M10 18v-7"/><path d="M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>',
  church: '<path d="M10 9h4"/><path d="M12 7v5"/><path d="M14 21v-3a2 2 0 0 0-4 0v3"/><path d="m18 9 3.52 2.147a1 1 0 0 1 .48.854V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.999a1 1 0 0 1 .48-.854L6 9"/><path d="M6 21V7a1 1 0 0 1 .376-.782l5-3.999a1 1 0 0 1 1.249.001l5 4A1 1 0 0 1 18 7v14"/>',
  fun: '<circle cx="12" cy="12" r="2"/><path d="M12 2v4"/><path d="m6.8 15-3.5 2"/><path d="m20.7 7-3.5 2"/><path d="M6.8 9 3.3 7"/><path d="m20.7 17-3.5-2"/><path d="m9 22 3-8 3 8"/><path d="M8 22h8"/><path d="M18 18.7a9 9 0 1 0-12 0"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  bag: '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>',
  waves: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  palm: '<path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4"/><path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3"/><path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35"/><path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>'
};
const ART = {
  restaurant: { from: "#f6e3d3", to: "#ecc9ab", ink: "#8a4b22", icon: ICON.utensils },
  cafe: { from: "#efe2d6", to: "#dcc1a6", ink: "#6b4126", icon: ICON.coffee },
  hotel: { from: "#e1e7f2", to: "#c5d1e8", ink: "#34507f", icon: ICON.bed },
  park: { from: "#e1efdf", to: "#c3dfbd", ink: "#2f6b34", icon: ICON.trees },
  museum: { from: "#ece4f2", to: "#d6c7e6", ink: "#5b3f80", icon: ICON.landmark },
  resort: { from: "#dff0ee", to: "#bfe1dc", ink: "#226b62", icon: ICON.palm },
  entertainment: { from: "#f4e0e6", to: "#e6c0cd", ink: "#86324f", icon: ICON.music },
  pool: { from: "#dcecf6", to: "#b9d9ee", ink: "#1f5f87", icon: ICON.waves },
  attraction: { from: "#f3ead6", to: "#e5d3a8", ink: "#7a5a16", icon: ICON.landmark },
  market: { from: "#f5e6d8", to: "#e8ccb0", ink: "#844a1e", icon: ICON.bag },
  event: { from: "#ede1f3", to: "#d8c0e7", ink: "#6a2f86", icon: ICON.calendar }
};
const cache = /* @__PURE__ */ new Map();
function categoryArt(type, hint = "") {
  const h = hint.toLowerCase();
  const icon = /worship|church|cathedral|monastery|mosque/.test(h) ? ICON.church : /amusement|gaming|arcade|theme park/.test(h) ? ICON.fun : void 0;
  const key = `${type}|${icon ? h : ""}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const a = ART[type] ?? ART.attraction;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a.from}"/><stop offset="1" stop-color="${a.to}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="400" cy="300" r="120" fill="#ffffff" fill-opacity="0.45"/><g transform="translate(328 228) scale(6)" fill="none" stroke="${a.ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon ?? a.icon}</g></svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  cache.set(key, url);
  return url;
}
function timeAgo(iso, now = Date.now()) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const minutes = Math.round((now - then) / 6e4);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? "day" : "days"} ago`;
  return new Date(iso).toLocaleDateString(void 0, { month: "short", day: "numeric" });
}
const PHOTOS = {
  nationalMuseum: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Ethiopian_National_Museum_in_Addis_Ababa.jpg/1280px-Ethiopian_National_Museum_in_Addis_Ababa.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Ethiopian_National_Museum_in_Addis_Ababa.jpg",
    author: "Ninaras",
    license: "CC BY 4.0"
  },
  holyTrinity: {
    src: "https://upload.wikimedia.org/wikipedia/commons/2/2d/Addis_Ababa_Ethiopia_2.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Addis_Ababa_Ethiopia_2.jpg",
    author: "Gize12",
    license: "CC BY-SA 4.0"
  },
  stGeorge: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Katedr%C3%A1la_sv._Ji%C5%99%C3%AD.jpg/1280px-Katedr%C3%A1la_sv._Ji%C5%99%C3%AD.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Katedr%C3%A1la_sv._Ji%C5%99%C3%AD.jpg",
    author: "Ondřej Žváček",
    license: "CC BY 2.5"
  },
  entoto: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/ET_Addis_asv2018-01_img16_Entoto.jpg/1280px-ET_Addis_asv2018-01_img16_Entoto.jpg",
    page: "https://commons.wikimedia.org/wiki/File:ET_Addis_asv2018-01_img16_Entoto.jpg",
    author: "A.Savin",
    license: "FAL"
  },
  entotoMaryam: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Entoto_Maryam_Church_in_Addis_Ababa.jpg/1280px-Entoto_Maryam_Church_in_Addis_Ababa.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Entoto_Maryam_Church_in_Addis_Ababa.jpg",
    author: "Ninaras",
    license: "CC BY 4.0"
  },
  redTerror: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/ET_Addis_asv2018-02_img7.jpg/1280px-ET_Addis_asv2018-02_img7.jpg",
    page: "https://commons.wikimedia.org/wiki/File:ET_Addis_asv2018-02_img7.jpg",
    author: "A.Savin",
    license: "FAL"
  },
  meskelSquare: {
    src: "https://upload.wikimedia.org/wikipedia/commons/d/d5/Meskal_Square_%2811237676556%29.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Meskal_Square_(11237676556).jpg",
    author: "David Stanley (Nanaimo, Canada)",
    license: "CC BY 2.0"
  },
  merkato: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/MercatoAddisAbeba08.jpg/1280px-MercatoAddisAbeba08.jpg",
    page: "https://commons.wikimedia.org/wiki/File:MercatoAddisAbeba08.jpg",
    author: "JanManu",
    license: "CC BY-SA 3.0"
  },
  unityPark: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Unity_Park_Addis_Ababa_Ethiopia_3.jpg/1280px-Unity_Park_Addis_Ababa_Ethiopia_3.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Unity_Park_Addis_Ababa_Ethiopia_3.jpg",
    author: "ምቅ37382",
    license: "CC BY-SA 4.0"
  },
  menelik: {
    src: "https://upload.wikimedia.org/wikipedia/commons/f/fc/Menelik_II_Addis_Abeba.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Menelik_II_Addis_Abeba.jpg",
    author: "VBzi",
    license: "CC BY 2.0"
  },
  tiglachin: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Exporting_Revolution_%28211109741%29.jpeg/1280px-Exporting_Revolution_%28211109741%29.jpeg",
    page: "https://commons.wikimedia.org/wiki/File:Exporting_Revolution_(211109741).jpeg",
    author: "Francisco Anzola",
    license: "CC BY 3.0"
  },
  sheraton: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Sheraton_Hotel%2C_Addis_Ababa_%282058298419%29.jpg/1280px-Sheraton_Hotel%2C_Addis_Ababa_%282058298419%29.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Sheraton_Hotel,_Addis_Ababa_(2058298419).jpg",
    author: "A. Davey (Where I Live Now: Pacific Northwest)",
    license: "CC BY 2.0"
  },
  taitu: {
    src: "https://upload.wikimedia.org/wikipedia/commons/1/11/Taitu_Hotel.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Taitu_Hotel.jpg",
    author: "Abel Asrat",
    license: "CC BY-SA 4.0"
  },
  hilton: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Ethiopia_IMG_4879_Addis_Abeba_%2838637730065%29.jpg/1280px-Ethiopia_IMG_4879_Addis_Abeba_%2838637730065%29.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Ethiopia_IMG_4879_Addis_Abeba_(38637730065).jpg",
    author: "Ninara (Helsinki, Finland)",
    license: "CC BY 2.0"
  },
  stadium: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/ET_Addis_asv2018-01_img02_Stadium.jpg/1280px-ET_Addis_asv2018-01_img02_Stadium.jpg",
    page: "https://commons.wikimedia.org/wiki/File:ET_Addis_asv2018-01_img02_Stadium.jpg",
    author: "A.Savin",
    license: "FAL"
  },
  nationalTheatre: {
    src: "https://thumb.wikimedia.org/wikipedia/en/thumb/2/2d/Ethiopian_National_Theatre.jpg/1280px-Ethiopian_National_Theatre.jpg",
    page: "https://en.wikipedia.org/wiki/File:Ethiopian_National_Theatre.jpg",
    author: "LuckyInWaco",
    license: "CC-BY-SA-3.0"
  },
  tomocaFront: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Tomoca%2C_Since_1953%2C_Addis_%2812586053334%29.jpg/1280px-Tomoca%2C_Since_1953%2C_Addis_%2812586053334%29.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Tomoca,_Since_1953,_Addis_(12586053334).jpg",
    author: "Rod Waddington (Kergunyah, Australia)",
    license: "CC BY-SA 2.0"
  },
  tomocaInside: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Inside_Tomoca_Coffee_House%2C_Addis_%2812586315014%29.jpg/1280px-Inside_Tomoca_Coffee_House%2C_Addis_%2812586315014%29.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Inside_Tomoca_Coffee_House,_Addis_(12586315014).jpg",
    author: "Rod Waddington (Kergunyah, Australia)",
    license: "CC BY-SA 2.0"
  },
  tomocaCounter: {
    src: "https://upload.wikimedia.org/wikipedia/commons/9/9c/Tomoca_Cafe_in_Addis_Ababa%2C_Ethiopia.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Tomoca_Cafe_in_Addis_Ababa,_Ethiopia.jpg",
    author: "Detvondeliv",
    license: "CC BY 4.0"
  },
  finfine: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Addis_abeba%2C_ristorante_finfine_adarash_01.jpg/1280px-Addis_abeba%2C_ristorante_finfine_adarash_01.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Addis_abeba,_ristorante_finfine_adarash_01.jpg",
    author: "Sailko",
    license: "CC BY 3.0"
  },
  finfineInside: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5f/Addis_abeba%2C_ristorante_finfine_adarash%2C_interno_01.jpg/1280px-Addis_abeba%2C_ristorante_finfine_adarash%2C_interno_01.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Addis_abeba,_ristorante_finfine_adarash,_interno_01.jpg",
    author: "Sailko",
    license: "CC BY 3.0"
  },
  topView: {
    src: "https://upload.wikimedia.org/wikipedia/commons/3/39/Top_of_Addis.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Top_of_Addis.jpg",
    author: "Nebiyu.s",
    license: "CC BY-SA 4.0"
  },
  ethnological: {
    src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Addis_abeba%2C_museo_etnografico%2C_nel_palazzo_di_haile_selassie_02.jpg/1280px-Addis_abeba%2C_museo_etnografico%2C_nel_palazzo_di_haile_selassie_02.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Addis_abeba,_museo_etnografico,_nel_palazzo_di_haile_selassie_02.jpg",
    author: "Sailko",
    license: "CC BY 3.0"
  }
};
function apiPlaceType(p) {
  return categoryToType(p.category, p.kind);
}
function hashSeed(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = h * 31 + id.charCodeAt(i) | 0;
  return Math.abs(h);
}
function stubFromApi(place) {
  const type = apiPlaceType(place);
  const cat = place.category.toLowerCase();
  const seed = hashSeed(place.id);
  const priceLevel = priceLevelFromPrices(place.prices) ?? 2;
  const crowds = ["quiet", "lively", "packed"];
  const crowd = crowds[seed % 3];
  const tags = [
    ...new Set(
      cat.split(/[\s,/]+/).map((t) => t.trim()).filter((t) => t.length > 1)
    )
  ];
  tags.push(cat);
  tags.push(...(place.tags ?? []).map((t) => t.toLowerCase()));
  if (type === "event") tags.push("tonight");
  if (cat.includes("museum")) tags.push("museum", "attraction");
  if (cat.includes("market")) tags.push("market", "shopping");
  if (cat.includes("park")) tags.push("park", "nature", "attraction");
  if (cat.includes("cafe") || cat.includes("coffee")) tags.push("wifi");
  if (cat.includes("restaurant") || cat.includes("ethiopian")) tags.push("groups");
  const cuisine = cat.includes("ethiopian") ? "Ethiopian" : cat.includes("international") ? "International" : void 0;
  return {
    id: place.id,
    type,
    name: place.name,
    tagline: place.description?.slice(0, 80) ?? `${place.category} in ${place.neighborhood}`,
    neighborhood: place.neighborhood,
    cuisine,
    // No photo yet: the category's card, never another place's photo.
    image: place.images?.[0] ?? categoryArt(type, `${place.category} ${tags.join(" ")}`),
    gallery: place.images?.length ? place.images : [categoryArt(type, `${place.category} ${tags.join(" ")}`)],
    priceLevel,
    priceIsGuess: priceLevelFromPrices(place.prices) === null,
    placeholderInfo: true,
    rating: place.rating ?? 0,
    reviewCount: place.reviewCount ?? 0,
    isOpen: true,
    hours: type === "event" ? "Doors vary" : "Hours vary — confirm with venue",
    verifiedAgo: "Recently listed",
    scoutVerified: false,
    difficulty: seed % 5 === 0 ? "tricky" : seed % 3 === 0 ? "moderate" : "easy",
    crowd,
    tags: tags.length ? tags : [place.category.toLowerCase()],
    description: place.description?.trim() || `${place.name} is a ${place.category.toLowerCase()} in ${place.neighborhood}. Scout details are being filled in.`,
    nearestLandmark: place.neighborhood,
    walkFromLandmark: "Ask locally or use in-app navigation",
    lat: place.latitude ?? 9.03 + seed % 100 / 1e4,
    lng: place.longitude ?? 38.76 + seed % 100 / 1e4,
    checkpoints: [],
    eventDate: place.eventDate,
    eventPrice: place.eventPrice,
    prices: place.prices ?? [],
    ...contactFields(place)
  };
}
const CURATED_CREDITS = new Map(
  Object.values(PHOTOS).map((p) => [p.src, { author: p.author, license: p.license, page: p.page }])
);
function creditsFor(place) {
  return (place.images ?? []).map(
    (src, i) => place.imageCredits?.[i] ?? CURATED_CREDITS.get(src) ?? null
  );
}
function contactFields(place) {
  return {
    imageCredits: creditsFor(place),
    goodFor: place.goodFor ?? [],
    parking: place.parking,
    wifi: place.wifi,
    phoneVerifiedAt: place.phoneVerifiedAt,
    lastVerifiedAt: place.lastVerifiedAt,
    // The "verified" badges follow the team's real check, not sample data.
    scoutVerified: Boolean(place.lastVerifiedAt),
    verifiedAgo: place.lastVerifiedAt ? `Checked ${timeAgo(place.lastVerifiedAt)}` : "Not yet verified",
    address: place.address,
    phone: place.phone,
    website: place.website,
    source: place.source,
    sourceLicense: place.sourceLicense
  };
}
function mergePlacesCatalog(apiPlaces) {
  const byId = /* @__PURE__ */ new Map();
  for (const d of destinations) byId.set(d.id, d);
  for (const e of events) byId.set(e.id, e);
  if (apiPlaces?.length) {
    for (const p of apiPlaces) {
      const existing = byId.get(p.id);
      if (existing) {
        byId.set(p.id, {
          ...existing,
          name: p.name,
          neighborhood: p.neighborhood,
          type: apiPlaceType(p),
          eventDate: p.eventDate ?? existing.eventDate,
          eventPrice: p.eventPrice ?? existing.eventPrice,
          prices: p.prices ?? existing.prices,
          priceLevel: priceLevelFromPrices(p.prices) ?? existing.priceLevel,
          tagline: p.description?.slice(0, 80) ?? existing.tagline,
          ...p.images?.length ? { image: p.images[0], gallery: p.images } : {},
          ...contactFields(p),
          lat: p.latitude ?? existing.lat,
          lng: p.longitude ?? existing.lng,
          // Real review totals from the backend replace the sample numbers.
          ...typeof p.reviewCount === "number" ? { rating: p.rating ?? 0, reviewCount: p.reviewCount } : {}
        });
      } else {
        byId.set(p.id, stubFromApi(p));
      }
    }
  }
  const all = [...byId.values()];
  const destinations$1 = all.filter((d) => d.type !== "event");
  const events$1 = all.filter((d) => d.type === "event");
  const getById$1 = (id) => byId.get(id) ?? getById(id);
  return { destinations: destinations$1, events: events$1, allItems: all, getById: getById$1 };
}
const staticCatalog = mergePlacesCatalog(void 0);
function usePlacesCatalog() {
  const query = useQuery({
    queryKey: ["places-catalog"],
    queryFn: async () => {
      try {
        const { places } = await apiClient.getPlaces();
        return mergePlacesCatalog(places);
      } catch {
        return staticCatalog;
      }
    },
    staleTime: 6e4,
    placeholderData: staticCatalog
  });
  return {
    ...staticCatalog,
    ...query.data,
    isLoading: query.isLoading,
    refetch: query.refetch
  };
}
export {
  placeOne as a,
  placeThree as b,
  placeTwo as c,
  eventOne as e,
  filterDestinations as f,
  neighborhoods as n,
  placeFour as p,
  quickCategories as q,
  timeAgo as t,
  usePlacesCatalog as u
};
