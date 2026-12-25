import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "../src/db/client";
import * as s from "../src/db/schema";
import { loadCuratedPlaces, seedCuratedPlaces } from "../src/db/seed-curated";
import { api } from "./helpers";

describe("curated restaurants and cafés", () => {
  const curated = loadCuratedPlaces();

  it("adds every venue with its menu prices, once", async () => {
    await seedCuratedPlaces(db());
    await seedCuratedPlaces(db()); // a second start changes nothing

    const rows = await db().select({ id: s.places.id }).from(s.places);
    const ids = new Set(rows.map((r) => r.id));
    for (const c of curated) expect(ids.has(c.slug)).toBe(true);

    const prices = await db().select().from(s.placePrices).where(eq(s.placePrices.placeId, "sheger-gebeta-b1-wesen"));
    expect(prices).toHaveLength(8);
    const coffee = prices.find((p) => p.label === "Coffee (from)")!;
    expect(coffee).toMatchObject({ pricingType: "FIXED", minPrice: 50, maxPrice: null, unit: "item", verificationStatus: "unverified" });
    const shiro = (await db().select().from(s.placePrices).where(eq(s.placePrices.placeId, "tsion-shiro-3-bole")))[0];
    expect(shiro).toMatchObject({ pricingType: "RANGE", minPrice: 180, maxPrice: 280 });
  });

  it("serves them through the API with details visitors need", async () => {
    await seedCuratedPlaces(db());
    const res = await api().get("/api/places/sami-cafe-restaurant-mekanisa-abo");
    expect(res.status).toBe(200);
    const place = res.body.place;
    expect(place).toMatchObject({
      name: "Sami Café & Restaurant",
      neighborhood: "Mekanisa Abo",
      category: "Cafe",
      phone: "+251985761876",
      website: "https://www.samicafeandrestaurant.com/sip-and-paint/",
      goodFor: ["couples", "groups"],
    });
    expect(place.description).toContain("Sip & Paint every Thursday, 18:00–20:00 (book by phone).");
    expect(place.description).toContain("Also: +251900033720.");
    expect(place.prices[0]).toMatchObject({ label: "Sip and Paint (per person)", unit: "person", minPrice: 1000 });

    const kumo = (await api().get("/api/places/kumo-asian-bakery-cafe-stadium")).body.place;
    expect(kumo.description).toContain("Hours: Daily 07:00–22:00.");
    expect(kumo.mapUrl).toBe("https://maps.app.goo.gl/qcb5sbtbae3CTRtE8");
    expect(kumo.latitude ?? null).toBeNull();
  });

  it("groups weekly hours, finds venue websites and keeps kids' prices out of the headline", async () => {
    await seedCuratedPlaces(db());
    const fike = (await api().get("/api/places/fike-kurt-and-kitfo-ankorcha")).body.place;
    expect(fike.description).toContain("Hours: Mon–Sat 08:00–22:00, Sun 09:00–22:00.");
    expect(fike.description).toContain("Also: +251912660597.");
    expect(fike.website).toBe("https://fikekurtandkitfo.com/menu.html");
    expect(fike.goodFor).toEqual(["couples", "working"]);
    // Its own menu page lists prices with delivery included; decimals are kept as listed.
    expect(fike.prices).toHaveLength(8);
    const fasting = fike.prices.find((p: { label: string }) => p.label === "ጎመን ክትፎ (የፆም)");
    expect(fasting).toMatchObject({ minPrice: 555.5, maxPrice: 555.5, unit: "item", verificationStatus: "unverified" });
    expect(fasting.notes).toContain("Prices include delivery");

    // Listing and delivery sites aren't the venue's website; the venue's own menu page is.
    expect((await api().get("/api/places/qignit-cafe-and-pizzeria-wesen")).body.place.website ?? null).toBeNull();
    expect((await api().get("/api/places/melala-coffee-wesen")).body.place.website ?? null).toBeNull();
    expect((await api().get("/api/places/yisken-coffee-wesen")).body.place.website).toBe("https://yiskencoffee.com.et/menu");

    const shack = (await api().get("/api/places/burger-shack-wesen")).body.place;
    expect(shack.images).toHaveLength(3);
    const kids = shack.prices.find((p: { label: string }) => p.label === "Kids cheese burger");
    expect(kids.audience).toBe("child");
  });
});
