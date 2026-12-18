/**
 * The Addis Ababa catalog: real landmarks, museums, churches, hotels, cafés and venues with
 * map coordinates, freely licensed photos (Wikimedia Commons) and typical prices, plus
 * upcoming events with ticket types.
 *
 * Safe to run on every start: places are added only if their id is missing, existing places
 * only get coordinates, photos and event details filled in where those are empty, and prices
 * and tickets are added only to listings that have none. Nothing a user entered is replaced.
 *
 * Prices are typical amounts gathered for planning and are marked unverified. Festival dates
 * are the real 2027 dates; other events are scheduled relative to the day the seed runs.
 */
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { logger } from "../lib/logger";
import type { Database, Tx } from "./client";
import { DEMO } from "./seed";
import * as s from "./schema";

type PlaceIn = typeof s.places.$inferInsert;
type PriceIn = Omit<typeof s.placePrices.$inferInsert, "placeId">;
type WaveIn = Omit<typeof s.ticketWaves.$inferInsert, "ticketTypeId" | "position">;
type TicketIn = { name: string; description?: string; waves: WaveIn[] };

// ── Photos (Wikimedia Commons; credited on the place page by the frontend) ────────────────

const C = "https://thumb.wikimedia.org/wikipedia/commons/thumb";
const U = "https://upload.wikimedia.org/wikipedia/commons";
const PHOTO = {
  nationalMuseum: `${C}/8/80/Ethiopian_National_Museum_in_Addis_Ababa.jpg/1280px-Ethiopian_National_Museum_in_Addis_Ababa.jpg`,
  holyTrinity: `${U}/2/2d/Addis_Ababa_Ethiopia_2.jpg`,
  stGeorge: `${C}/b/b7/Katedr%C3%A1la_sv._Ji%C5%99%C3%AD.jpg/1280px-Katedr%C3%A1la_sv._Ji%C5%99%C3%AD.jpg`,
  entoto: `${C}/c/c1/ET_Addis_asv2018-01_img16_Entoto.jpg/1280px-ET_Addis_asv2018-01_img16_Entoto.jpg`,
  entotoMaryam: `${C}/9/9a/Entoto_Maryam_Church_in_Addis_Ababa.jpg/1280px-Entoto_Maryam_Church_in_Addis_Ababa.jpg`,
  redTerror: `${C}/e/ef/ET_Addis_asv2018-02_img7.jpg/1280px-ET_Addis_asv2018-02_img7.jpg`,
  meskelSquare: `${U}/d/d5/Meskal_Square_%2811237676556%29.jpg`,
  merkato: `${C}/3/37/MercatoAddisAbeba08.jpg/1280px-MercatoAddisAbeba08.jpg`,
  unityPark: `${C}/3/33/Unity_Park_Addis_Ababa_Ethiopia_3.jpg/1280px-Unity_Park_Addis_Ababa_Ethiopia_3.jpg`,
  menelik: `${U}/f/fc/Menelik_II_Addis_Abeba.jpg`,
  tiglachin: `${C}/8/8a/Exporting_Revolution_%28211109741%29.jpeg/1280px-Exporting_Revolution_%28211109741%29.jpeg`,
  sheraton: `${C}/1/15/Sheraton_Hotel%2C_Addis_Ababa_%282058298419%29.jpg/1280px-Sheraton_Hotel%2C_Addis_Ababa_%282058298419%29.jpg`,
  taitu: `${U}/1/11/Taitu_Hotel.jpg`,
  hilton: `${C}/a/a7/Ethiopia_IMG_4879_Addis_Abeba_%2838637730065%29.jpg/1280px-Ethiopia_IMG_4879_Addis_Abeba_%2838637730065%29.jpg`,
  stadium: `${C}/0/0d/ET_Addis_asv2018-01_img02_Stadium.jpg/1280px-ET_Addis_asv2018-01_img02_Stadium.jpg`,
  nationalTheatre: "https://thumb.wikimedia.org/wikipedia/en/thumb/2/2d/Ethiopian_National_Theatre.jpg/1280px-Ethiopian_National_Theatre.jpg",
  tomocaFront: `${C}/9/9f/Tomoca%2C_Since_1953%2C_Addis_%2812586053334%29.jpg/1280px-Tomoca%2C_Since_1953%2C_Addis_%2812586053334%29.jpg`,
  tomocaInside: `${C}/3/35/Inside_Tomoca_Coffee_House%2C_Addis_%2812586315014%29.jpg/1280px-Inside_Tomoca_Coffee_House%2C_Addis_%2812586315014%29.jpg`,
  tomocaCounter: `${U}/9/9c/Tomoca_Cafe_in_Addis_Ababa%2C_Ethiopia.jpg`,
  finfine: `${C}/c/c8/Addis_abeba%2C_ristorante_finfine_adarash_01.jpg/1280px-Addis_abeba%2C_ristorante_finfine_adarash_01.jpg`,
  finfineInside: `${C}/5/5f/Addis_abeba%2C_ristorante_finfine_adarash%2C_interno_01.jpg/1280px-Addis_abeba%2C_ristorante_finfine_adarash%2C_interno_01.jpg`,
  topView: `${U}/3/39/Top_of_Addis.jpg`,
  ethnological: `${C}/6/69/Addis_abeba%2C_museo_etnografico%2C_nel_palazzo_di_haile_selassie_02.jpg/1280px-Addis_abeba%2C_museo_etnografico%2C_nel_palazzo_di_haile_selassie_02.jpg`,
};

const maps = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}`;

// ── Places ──────────────────────────────────────────────────────────────────────────────

interface PlaceSeed extends Omit<PlaceIn, "kind"> {
  prices?: PriceIn[];
}

const PLACES: PlaceSeed[] = [
  // Demo places already in older databases: filled in with coordinates and photos.
  { id: "yod-abyssinia", name: "Yod Abyssinia", neighborhood: "Bole", category: "Restaurant", latitude: 8.9963, longitude: 38.7885, tags: ["ethiopian", "cultural show", "groups"] },
  { id: "kaldis-bole", name: "Kaldi's Coffee", neighborhood: "Bole", category: "Cafe", latitude: 8.9979, longitude: 38.7862, tags: ["coffee", "wifi"] },
  { id: "sky-lounge", name: "Sky Lounge", neighborhood: "Kazanchis", category: "Restaurant", latitude: 9.0186, longitude: 38.7668, tags: ["views", "dinner"] },
  { id: "garden-cafe", name: "The Garden", neighborhood: "Kazanchis", category: "Cafe", latitude: 9.0172, longitude: 38.7683 },
  { id: "national-museum", name: "National Museum of Ethiopia", neighborhood: "Arat Kilo", category: "Museum", latitude: 9.0393, longitude: 38.7614, images: [PHOTO.nationalMuseum], description: "Home of Lucy (Dinknesh), the 3.2-million-year-old hominid skeleton, alongside royal regalia, Aksumite artefacts and modern Ethiopian art.", tags: ["history", "lucy", "attraction"] },
  { id: "entoto-park", name: "Entoto Park", neighborhood: "Entoto", category: "Park", latitude: 9.0884, longitude: 38.7607, images: [PHOTO.entoto, PHOTO.topView], description: "Eucalyptus-forested hills above the city with walking trails, horse riding, cafés and the best views over Addis Ababa.", tags: ["hiking", "views", "nature"] },
  { id: "merkato-spice", name: "Merkato", neighborhood: "Merkato", category: "Market", latitude: 9.0306, longitude: 38.7369, images: [PHOTO.merkato], description: "One of Africa's largest open-air markets: spices, coffee, baskets, textiles and recycled-goods workshops across dozens of blocks.", tags: ["market", "spices", "shopping"] },
  { id: "tomoca", name: "Tomoca Coffee", neighborhood: "Piazza", category: "Cafe", latitude: 9.0327, longitude: 38.7520, images: [PHOTO.tomocaFront, PHOTO.tomocaInside, PHOTO.tomocaCounter], description: "Roasting in Piazza since 1953. Standing-bar macchiatos and freshly roasted beans to take home.", tags: ["coffee", "historic"] },
  { id: "addis-university-cafe", name: "4 Kilo Campus Café", neighborhood: "4 Kilo", category: "Cafe", latitude: 9.0338, longitude: 38.7629 },
  { id: "sheraton-lounge", name: "Sheraton Addis", neighborhood: "Kazanchis", category: "Hotel", latitude: 9.0222, longitude: 38.7600, images: [PHOTO.sheraton], description: "Landmark five-star hotel with gardens, pools, several restaurants and a lounge bar.", tags: ["luxury", "pool"] },

  // Landmarks and attractions.
  {
    id: "holy-trinity-cathedral", name: "Holy Trinity Cathedral", neighborhood: "Arat Kilo", category: "Attraction",
    latitude: 9.0306, longitude: 38.7665, images: [PHOTO.holyTrinity],
    description: "Ethiopia's most important Orthodox cathedral after Aksum, with stained glass, murals, and the tombs of Emperor Haile Selassie and Empress Menen.",
    tags: ["church", "history", "architecture"],
    prices: [
      { label: "Entrance (incl. museum)", pricingType: "FIXED", minPrice: 300, maxPrice: 300, unit: "person", audience: "foreign" },
      { label: "Entrance", pricingType: "FIXED", minPrice: 50, maxPrice: 50, unit: "person", audience: "local" },
    ],
  },
  {
    id: "st-george-cathedral", name: "St. George's Cathedral", neighborhood: "Piazza", category: "Attraction",
    latitude: 9.0377, longitude: 38.7505, images: [PHOTO.stGeorge],
    description: "Octagonal cathedral built in 1896 to commemorate the victory at Adwa, with a small museum and paintings by Afewerk Tekle.",
    tags: ["church", "history", "adwa"],
    prices: [
      { label: "Entrance (incl. museum)", pricingType: "FIXED", minPrice: 200, maxPrice: 200, unit: "person", audience: "foreign" },
      { label: "Entrance", pricingType: "FIXED", minPrice: 30, maxPrice: 30, unit: "person", audience: "local" },
    ],
  },
  {
    id: "entoto-maryam", name: "Entoto Maryam Church", neighborhood: "Entoto", category: "Attraction",
    latitude: 9.0939, longitude: 38.7626, images: [PHOTO.entotoMaryam],
    description: "Hilltop church where Emperor Menelik II was crowned in 1882, with a museum of royal and church treasures.",
    tags: ["church", "history", "views"],
    prices: [{ label: "Museum entrance", pricingType: "FIXED", minPrice: 100, maxPrice: 200, unit: "person" }],
  },
  {
    id: "ethnological-museum", name: "Ethnological Museum", neighborhood: "6 Kilo", category: "Museum",
    latitude: 9.0466, longitude: 38.7627, images: [PHOTO.ethnological],
    description: "Inside Haile Selassie's former palace on the Addis Ababa University campus: Ethiopia's peoples, crafts, music and the emperor's own bedroom.",
    tags: ["history", "culture", "university"],
    prices: [
      { label: "Entrance", pricingType: "FIXED", minPrice: 200, maxPrice: 200, unit: "person", audience: "foreign" },
      { label: "Entrance", pricingType: "FIXED", minPrice: 20, maxPrice: 20, unit: "person", audience: "local" },
    ],
  },
  {
    id: "red-terror-museum", name: "Red Terror Martyrs' Memorial Museum", neighborhood: "Meskel Square", category: "Museum",
    latitude: 9.0103, longitude: 38.7627, images: [PHOTO.redTerror],
    description: "A moving memorial to the victims of the Derg regime's Red Terror (1977–78), guided by survivors.",
    tags: ["history", "memorial"],
    prices: [{ label: "Entrance", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "visit", notes: "Free; donations welcome." }],
  },
  {
    id: "unity-park", name: "Unity Park", neighborhood: "Arat Kilo", category: "Park",
    latitude: 9.0196, longitude: 38.7634, images: [PHOTO.unityPark],
    description: "Gardens, a zoo with Ethiopian lions and the historic halls of the National Palace compound, opened to the public in 2019.",
    tags: ["palace", "zoo", "family"],
    prices: [
      { label: "Entrance", pricingType: "FIXED", minPrice: 1000, maxPrice: 1000, unit: "person", audience: "foreign" },
      { label: "Entrance", pricingType: "FIXED", minPrice: 200, maxPrice: 200, unit: "person", audience: "local" },
      { label: "Zoo and palace add-on", pricingType: "FIXED", minPrice: 300, maxPrice: 300, unit: "person", isOptional: true },
    ],
  },
  {
    id: "meskel-square", name: "Meskel Square", neighborhood: "Meskel Square", category: "Attraction",
    latitude: 9.0107, longitude: 38.7612, images: [PHOTO.meskelSquare],
    description: "The city's great public square, home to the Meskel bonfire festival every September and to rallies, runs and concerts.",
    tags: ["landmark", "festival"],
    prices: [{ label: "Entrance", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "visit" }],
  },
  {
    id: "menelik-square", name: "Emperor Menelik II Statue", neighborhood: "Piazza", category: "Attraction",
    latitude: 9.0366, longitude: 38.7517, images: [PHOTO.menelik],
    description: "Equestrian statue of Menelik II, founder of Addis Ababa, in the square in front of St. George's Cathedral.",
    tags: ["landmark", "history"],
    prices: [{ label: "Entrance", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "visit" }],
  },
  {
    id: "tiglachin-monument", name: "Tiglachin Monument", neighborhood: "Churchill Avenue", category: "Attraction",
    latitude: 9.0146, longitude: 38.7497, images: [PHOTO.tiglachin],
    description: "Derg-era monument to the Ethiopian and Cuban soldiers of the Ogaden War, with a tall red-star obelisk and bronze reliefs.",
    tags: ["landmark", "history"],
    prices: [{ label: "Entrance", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "visit" }],
  },
  {
    id: "national-theatre", name: "Ethiopian National Theatre", neighborhood: "Churchill Avenue", category: "Entertainment",
    latitude: 9.0249, longitude: 38.7496, images: [PHOTO.nationalTheatre],
    description: "Plays, music and dance in Amharic since 1955, on Churchill Avenue.",
    tags: ["theatre", "culture"],
    prices: [{ label: "Ticket", pricingType: "RANGE", minPrice: 100, maxPrice: 300, unit: "person" }],
  },
  {
    id: "addis-stadium", name: "Addis Ababa Stadium", neighborhood: "Stadium", category: "Entertainment",
    latitude: 9.0136, longitude: 38.7571, images: [PHOTO.stadium],
    description: "The city's historic football stadium, home ground for Ethiopian Premier League matches.",
    tags: ["football", "sports"],
    prices: [{ label: "Match ticket", pricingType: "RANGE", minPrice: 50, maxPrice: 300, unit: "person" }],
  },

  // Hotels, restaurants and cafés.
  {
    id: "taitu-hotel", name: "Taitu Hotel", neighborhood: "Piazza", category: "Hotel",
    latitude: 9.0338, longitude: 38.7528, images: [PHOTO.taitu],
    description: "Ethiopia's first hotel, founded by Empress Taitu in 1907. Simple rooms, a famous vegetarian lunch buffet and live jazz nights.",
    tags: ["historic", "budget", "jazz"],
    prices: [
      { label: "Double room", pricingType: "PER_NIGHT", minPrice: 2500, maxPrice: 4500, unit: "night" },
      { label: "Vegan lunch buffet", pricingType: "FIXED", minPrice: 350, maxPrice: 350, unit: "person" },
    ],
  },
  {
    id: "hilton-addis", name: "Hilton Addis Ababa", neighborhood: "Kazanchis", category: "Hotel",
    latitude: 9.0199, longitude: 38.7646, images: [PHOTO.hilton],
    description: "Long-standing international hotel next to the palace grounds, with a spring-fed pool, gardens and several restaurants.",
    tags: ["pool", "business"],
    prices: [
      { label: "Standard room", pricingType: "PER_NIGHT", minPrice: 14000, maxPrice: 22000, unit: "night" },
      { label: "Pool day pass", pricingType: "FIXED", minPrice: 1200, maxPrice: 1500, unit: "person", isOptional: true },
    ],
  },
  {
    id: "finfine-adarash", name: "Finfine Adarash", neighborhood: "Filwoha", category: "Restaurant",
    latitude: 9.0236, longitude: 38.7637, images: [PHOTO.finfine, PHOTO.finfineInside],
    description: "Traditional Ethiopian dishes served in an atmospheric old wooden house near the Filwoha hot springs.",
    tags: ["ethiopian", "historic", "groups"],
    prices: [{ label: "Lunch or dinner", pricingType: "MENU_BASED", minPrice: 300, maxPrice: 700, unit: "person" }],
  },
  {
    id: "fendika", name: "Fendika Cultural Center", neighborhood: "Kazanchis", category: "Entertainment",
    latitude: 9.0177, longitude: 38.7700,
    description: "Azmari and Ethio-jazz music house run by dancer Melaku Belay, with an art gallery and live shows most nights.",
    tags: ["live music", "azmari", "nightlife"],
    prices: [{ label: "Entry", pricingType: "RANGE", minPrice: 200, maxPrice: 500, unit: "person" }],
  },
  {
    id: "friendship-park", name: "Friendship Park", neighborhood: "Arat Kilo", category: "Park",
    latitude: 9.0228, longitude: 38.7578,
    description: "Riverside park below the palace with lakes, lawns and the Sheger skyline; popular for evening walks.",
    tags: ["park", "family", "walks"],
    prices: [{ label: "Entrance", pricingType: "FIXED", minPrice: 100, maxPrice: 100, unit: "person" }],
  },
  {
    id: "jan-meda", name: "Jan Meda", neighborhood: "Jan Meda", category: "Park",
    latitude: 9.0530, longitude: 38.7700,
    description: "Wide open fields north of the centre, best known as the main Timket (Epiphany) celebration ground.",
    tags: ["festival", "open space"],
    prices: [{ label: "Entrance", pricingType: "FREE", minPrice: 0, maxPrice: 0, unit: "visit" }],
  },
  {
    id: "edna-mall", name: "Edna Mall", neighborhood: "Bole", category: "Entertainment",
    latitude: 8.9987, longitude: 38.7877,
    description: "Shopping centre on Bole Road with a cinema, games arcade and cafés.",
    tags: ["cinema", "shopping", "family"],
    prices: [{ label: "Cinema ticket", pricingType: "FIXED", minPrice: 250, maxPrice: 350, unit: "person" }],
  },
];

/**
 * Typical visitor info for the curated places (unverified: no verified date is set, so the
 * app shows it as not yet checked).
 */
const VISITOR_INFO: Record<string, Pick<PlaceIn, "goodFor" | "parking" | "wifi">> = {
  "yod-abyssinia": { goodFor: ["groups", "birthday", "couples", "romantic"], parking: "free" },
  "kaldis-bole": { goodFor: ["working", "family"], parking: "street", wifi: "good" },
  "sky-lounge": { goodFor: ["couples", "romantic", "birthday"], parking: "free" },
  "garden-cafe": { goodFor: ["couples", "family", "working"], wifi: "good" },
  "national-museum": { goodFor: ["family", "groups"], parking: "free" },
  "entoto-park": { goodFor: ["family", "couples", "groups"], parking: "free", wifi: "none" },
  "merkato-spice": { goodFor: ["groups"], parking: "street", wifi: "none" },
  tomoca: { goodFor: ["couples"], parking: "street", wifi: "none" },
  "addis-university-cafe": { goodFor: ["working"], wifi: "good" },
  "sheraton-lounge": { goodFor: ["couples", "romantic", "birthday", "family"], parking: "free", wifi: "fast" },
  "holy-trinity-cathedral": { goodFor: ["family", "groups"], parking: "street" },
  "st-george-cathedral": { goodFor: ["family", "groups"], parking: "street" },
  "unity-park": { goodFor: ["family", "couples"] },
  "taitu-hotel": { goodFor: ["groups", "couples"], parking: "free", wifi: "good" },
  "hilton-addis": { goodFor: ["family", "birthday", "working"], parking: "free", wifi: "fast" },
  "finfine-adarash": { goodFor: ["groups", "couples", "romantic"], parking: "street" },
  fendika: { goodFor: ["couples", "groups", "birthday"], parking: "street" },
  "friendship-park": { goodFor: ["family", "couples"] },
  "edna-mall": { goodFor: ["family", "groups"], parking: "paid" },
};

// ── Events ──────────────────────────────────────────────────────────────────────────────

/** A time in Addis Ababa (UTC+3, no daylight saving) as a Date. */
const addis = (date: string, time: string) => new Date(`${date}T${time}:00+03:00`);

/** The next given weekday (0 = Sunday) at least `minDays` from now, at an Addis Ababa time. */
function nextWeekday(day: number, time: string, minDays = 2): Date {
  const now = new Date();
  const d = new Date(now.getTime() + minDays * 86_400_000);
  while (d.getUTCDay() !== day) d.setUTCDate(d.getUTCDate() + 1);
  return addis(d.toISOString().slice(0, 10), time);
}
const plusHours = (d: Date, h: number) => new Date(d.getTime() + h * 3_600_000);
const minusDays = (d: Date, n: number) => new Date(d.getTime() - n * 86_400_000);

const ticket = (name: string, price: number, quantity: number, more: Partial<WaveIn> = {}): WaveIn => ({
  name,
  price,
  quantity,
  maxPerOrder: 10,
  trigger: "default",
  ...more,
});

interface EventSeed extends Omit<PlaceIn, "kind"> {
  tickets?: TicketIn[];
}

function events(): EventSeed[] {
  const friday = nextWeekday(5, "21:00");
  const saturday = nextWeekday(6, "09:00");
  const sunday = nextWeekday(0, "06:00");
  const theatre = nextWeekday(4, "18:30", 9);
  const football = nextWeekday(0, "16:00", 6);
  const jazz = nextWeekday(3, "20:00");
  const rooftop = nextWeekday(6, "17:00");
  const newYear = addis("2026-12-31", "20:00");
  const nyEnd = addis("2027-01-01", "02:00");
  const safeNewYear = newYear > new Date() ? newYear : nextWeekday(6, "20:00", 7);

  return [
    // Demo events from older databases: given real times, venues and tickets.
    {
      id: "jazz-night", name: "Ethio-jazz Night at Taitu", neighborhood: "Piazza", category: "Live music",
      description: "The weekly Ethio-jazz session in the Taitu Hotel's old hall: a house band playing Ethio-jazz standards, with tej and snacks at the bar.",
      startsAt: jazz, endsAt: plusHours(jazz, 3), venueName: "Taitu Hotel", city: "Addis Ababa", country: "Ethiopia",
      latitude: 9.0338, longitude: 38.7528, mapUrl: maps(9.0338, 38.7528), images: [PHOTO.taitu], capacity: 150,
      tags: ["jazz", "live music"],
      tickets: [{ name: "Regular", waves: [ticket("Regular", 500, 140)] }],
    },
    {
      id: "rooftop-mix", name: "Sunset Rooftop Sessions", neighborhood: "Bole", category: "Nightlife",
      description: "DJs playing Afrobeats and Ethiopian pop from sunset on a Bole rooftop. Over-21s.",
      startsAt: rooftop, endsAt: plusHours(rooftop, 6), venueName: "Bole rooftop (address on the ticket)", city: "Addis Ababa", country: "Ethiopia",
      latitude: 8.9975, longitude: 38.7870, mapUrl: maps(8.9975, 38.787), images: [PHOTO.topView], capacity: 250, minAge: 21, maxAge: 99,
      tags: ["dj", "rooftop", "sunset"],
      tickets: [
        { name: "Regular", waves: [ticket("Early bird", 300, 80), ticket("Regular", 400, 150, { trigger: "sell_out" })] },
        { name: "VIP table (4 people)", description: "Reserved table with a bottle", waves: [ticket("VIP table (4 people)", 4000, 10, { maxPerOrder: 2 })] },
      ],
    },

    // Real festivals (fixed dates).
    {
      id: "genna-2027", name: "Genna (Ethiopian Christmas) Vigil", neighborhood: "Arat Kilo", category: "Festival",
      description: "The all-night Christmas Eve liturgy at Holy Trinity Cathedral, with worshippers in white netela shawls and candles. Free; dress modestly.",
      startsAt: addis("2027-01-06", "18:00"), endsAt: addis("2027-01-07", "06:00"), venueName: "Holy Trinity Cathedral", city: "Addis Ababa", country: "Ethiopia",
      latitude: 9.0306, longitude: 38.7665, mapUrl: maps(9.0306, 38.7665), images: [PHOTO.holyTrinity],
      tags: ["genna", "christmas", "orthodox", "free"],
    },
    {
      id: "timket-2027", name: "Timket (Epiphany) at Jan Meda", neighborhood: "Jan Meda", category: "Festival",
      description: "The tabots of the city's churches are carried in procession to Jan Meda on Ketera eve; the blessing of the waters follows at dawn. Free and outdoors; come early.",
      startsAt: addis("2027-01-18", "14:00"), endsAt: addis("2027-01-19", "14:00"), venueName: "Jan Meda", city: "Addis Ababa", country: "Ethiopia",
      latitude: 9.053, longitude: 38.77, mapUrl: maps(9.053, 38.77),
      tags: ["timket", "epiphany", "orthodox", "free", "unesco"],
    },

    // Ticketed events.
    {
      id: "nye-gala-2026", name: "New Year's Eve Gala", neighborhood: "Kazanchis", category: "Nightlife",
      description: "Dinner buffet, live band and DJ until late, with a countdown at midnight in the hotel's ballroom.",
      startsAt: safeNewYear, endsAt: safeNewYear === newYear ? nyEnd : plusHours(safeNewYear, 6), venueName: "Hilton Addis Ababa", city: "Addis Ababa", country: "Ethiopia",
      latitude: 9.0199, longitude: 38.7646, mapUrl: maps(9.0199, 38.7646), images: [PHOTO.hilton], capacity: 400, minAge: 18, maxAge: 99,
      tags: ["new year", "gala", "dinner"],
      tickets: [
        { name: "Regular", description: "Buffet dinner and entry", waves: [ticket("Regular", 3500, 300)] },
        { name: "VIP", description: "Front tables, welcome drink and dessert bar", waves: [ticket("VIP", 6000, 60, { maxPerOrder: 6 })] },
      ],
    },
    {
      id: "fendika-azmari-night", name: "Azmari Night at Fendika", neighborhood: "Kazanchis", category: "Live music",
      description: "Masenqo, kebero and improvised azmari verses, with eskista dancers from the Fendika troupe. Arrive by 22:00 for a seat.",
      startsAt: friday, endsAt: plusHours(friday, 4), venueName: "Fendika Cultural Center", city: "Addis Ababa", country: "Ethiopia",
      latitude: 9.0177, longitude: 38.77, mapUrl: maps(9.0177, 38.77), capacity: 120,
      tags: ["azmari", "eskista", "traditional"],
      tickets: [{ name: "Regular", waves: [ticket("Regular", 300, 110)] }],
    },
    {
      id: "merkato-spice-walk", name: "Merkato Spice & Coffee Walk", neighborhood: "Merkato", category: "Food & drink",
      description: "A three-hour guided walk through Merkato's spice, coffee and recycling quarters, ending with a coffee ceremony. Groups of up to 12.",
      startsAt: saturday, endsAt: plusHours(saturday, 3), venueName: "Merkato (meet at Anwar Mosque)", city: "Addis Ababa", country: "Ethiopia",
      latitude: 9.0333, longitude: 38.7385, mapUrl: maps(9.0333, 38.7385), images: [PHOTO.merkato], capacity: 12,
      tags: ["tour", "market", "coffee"],
      tickets: [{ name: "Walk", description: "Guide, tastings and coffee ceremony", waves: [ticket("Walk", 800, 12, { maxPerOrder: 4 })] }],
    },
    {
      id: "entoto-sunrise-hike", name: "Entoto Sunrise Hike", neighborhood: "Entoto", category: "Sports",
      description: "A guided 8 km hike through the Entoto eucalyptus forest to watch the sun rise over the city, with breakfast at Entoto Park.",
      startsAt: sunday, endsAt: plusHours(sunday, 4), venueName: "Entoto Park main gate", city: "Addis Ababa", country: "Ethiopia",
      latitude: 9.0884, longitude: 38.7607, mapUrl: maps(9.0884, 38.7607), images: [PHOTO.entoto], capacity: 30,
      tags: ["hiking", "sunrise", "outdoors"],
      tickets: [
        {
          name: "Hike + breakfast",
          waves: [
            ticket("Early bird", 450, 15, { maxPerOrder: 4 }),
            ticket("Regular", 600, 15, { trigger: "date", startsAt: minusDays(sunday, 2), maxPerOrder: 4 }),
          ],
        },
      ],
    },
    {
      id: "national-theatre-play", name: "Evening Play at the National Theatre", neighborhood: "Churchill Avenue", category: "Arts & culture",
      description: "An Amharic-language drama from the National Theatre's resident company. About two hours with an interval.",
      startsAt: theatre, endsAt: plusHours(theatre, 2.5), venueName: "Ethiopian National Theatre", city: "Addis Ababa", country: "Ethiopia",
      latitude: 9.0249, longitude: 38.7496, mapUrl: maps(9.0249, 38.7496), images: [PHOTO.nationalTheatre], capacity: 1200,
      tags: ["theatre", "amharic"],
      tickets: [
        { name: "Balcony", waves: [ticket("Balcony", 150, 500)] },
        { name: "Stalls", waves: [ticket("Stalls", 250, 600)] },
      ],
    },
    {
      id: "premier-league-derby", name: "Ethiopian Premier League Match", neighborhood: "Stadium", category: "Sports",
      description: "Afternoon league football at the historic Addis Ababa Stadium.",
      startsAt: football, endsAt: plusHours(football, 2), venueName: "Addis Ababa Stadium", city: "Addis Ababa", country: "Ethiopia",
      latitude: 9.0136, longitude: 38.7571, mapUrl: maps(9.0136, 38.7571), images: [PHOTO.stadium], capacity: 20000,
      tags: ["football", "sports"],
      tickets: [
        { name: "Open stand", waves: [ticket("Open stand", 50, 15000)] },
        { name: "Covered stand", waves: [ticket("Covered stand", 200, 4000)] },
        { name: "VIP", waves: [ticket("VIP", 500, 300, { maxPerOrder: 4 })] },
      ],
    },
  ];
}

/** "Sat 21 Dec · 17:00", the label older clients show. */
function eventDateLabel(d: Date): string {
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Addis_Ababa", ...o }).format(d);
  return `${fmt({ weekday: "short", day: "numeric", month: "short" }).replace(",", "")} · ${fmt({ hour: "2-digit", minute: "2-digit" })}`;
}

/** "From 300 ETB" / "Free", from the first wave of each ticket type. */
function eventPriceLabel(tickets: TicketIn[] | undefined): string {
  if (!tickets?.length) return "Free";
  const prices = tickets.map((t) => Number(t.waves[0].price));
  const min = Math.min(...prices);
  return `${prices.length > 1 ? "From " : ""}${min.toLocaleString("en-US")} ETB`;
}

// ── Seeding ─────────────────────────────────────────────────────────────────────────────

/** Fills only empty columns of an existing row, so edits made in the app are kept. */
async function fillMissing(tx: Tx, id: string, values: Partial<PlaceIn>) {
  const [row] = await tx.select().from(s.places).where(eq(s.places.id, id));
  if (!row) return;
  const patch: Partial<PlaceIn> = {};
  for (const [key, value] of Object.entries(values) as [keyof PlaceIn, unknown][]) {
    if (value === undefined || key === "id") continue;
    const current = row[key as keyof typeof row];
    const empty = current === null || current === undefined || (Array.isArray(current) && current.length === 0);
    if (empty) (patch as Record<string, unknown>)[key] = value;
  }
  // An event dated only by its old label ("Tonight · 20:00") gets the new label with its time.
  if (patch.startsAt) patch.eventDate = eventDateLabel(patch.startsAt as Date);
  if (Object.keys(patch).length) await tx.update(s.places).set(patch).where(eq(s.places.id, id));
}

export async function seedCatalog(db: Database) {
  const [organizer] = await db.select({ id: s.organizations.id }).from(s.organizations).where(eq(s.organizations.id, DEMO.eventsOrg));
  const eventsOrg = organizer?.id ?? null;
  const eventSeeds = events();

  const counts = await db.transaction(async (tx) => {
    let added = 0;
    let prices = 0;
    let ticketTypes = 0;

    const all = [
      ...PLACES.map((p) => ({ ...p, ...VISITOR_INFO[p.id], kind: "place" as const, tickets: undefined })),
      ...eventSeeds.map((e) => ({ ...e, kind: "event" as const, prices: undefined })),
    ];
    const existing = new Set(
      (await tx.select({ id: s.places.id }).from(s.places).where(inArray(s.places.id, all.map((p) => p.id)))).map((r) => r.id),
    );

    for (const { prices: priceRows, tickets, ...p } of all) {
      const values: PlaceIn = {
        ...p,
        ...(p.kind === "event"
          ? {
              organizationId: eventsOrg,
              createdBy: eventsOrg ? DEMO.organizer : null,
              eventDate: p.startsAt ? eventDateLabel(p.startsAt as Date) : undefined,
              eventPrice: eventPriceLabel(tickets),
            }
          : {}),
      };
      if (existing.has(p.id)) {
        // Name, category and ownership stay as they are; empty details get filled in.
        const { name: _n, category: _c, neighborhood: _h, organizationId: _o, createdBy: _b, eventPrice: _p, ...details } = values;
        await fillMissing(tx, p.id, details);
      } else {
        await tx.insert(s.places).values(values);
        added++;
      }

      if (priceRows?.length) {
        const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(s.placePrices).where(eq(s.placePrices.placeId, p.id));
        if (n === 0) {
          await tx.insert(s.placePrices).values(
            priceRows.map((r) => ({ notes: "Typical price; not yet verified.", ...r, placeId: p.id })),
          );
          prices += priceRows.length;
        }
      }

      if (tickets?.length) {
        const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(s.ticketTypes).where(eq(s.ticketTypes.placeId, p.id));
        if (n === 0) {
          for (const [position, t] of tickets.entries()) {
            const [type] = await tx
              .insert(s.ticketTypes)
              .values({ placeId: p.id, name: t.name, description: t.description, position })
              .returning({ id: s.ticketTypes.id });
            await tx.insert(s.ticketWaves).values(t.waves.map((w, i) => ({ ...w, ticketTypeId: type.id, position: i })));
            ticketTypes++;
          }
          await tx.update(s.places).set({ eventPrice: eventPriceLabel(tickets) }).where(eq(s.places.id, p.id));
        }
      }
    }

    // Old demo events without a ticket setup but with a single-price "Ticket" row keep it;
    // events that now have ticket types don't need the duplicate price row.
    await tx
      .delete(s.placePrices)
      .where(
        and(
          inArray(s.placePrices.placeId, eventSeeds.filter((e) => e.tickets?.length).map((e) => e.id)),
          eq(s.placePrices.label, "Ticket"),
          isNull(s.placePrices.lastVerifiedAt),
        ),
      );

    return { added, prices, ticketTypes };
  });

  if (counts.added || counts.prices || counts.ticketTypes) {
    logger.info(counts, "Seeded the Addis Ababa catalog");
  }
}
