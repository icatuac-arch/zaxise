import { describe, it, expect } from "vitest";
import {
  normalizeClassifiedsMetro,
  normalizeEventsMetro,
  resolveCategory,
} from "../src/lib/metro";

describe("normalizeClassifiedsMetro", () => {
  it("maps NY variants to new-york", () => {
    expect(normalizeClassifiedsMetro("new-york")).toBe("new-york");
    expect(normalizeClassifiedsMetro("new_york")).toBe("new-york");
    expect(normalizeClassifiedsMetro("New York")).toBe("new-york");
    expect(normalizeClassifiedsMetro("ny")).toBe("new-york");
    expect(normalizeClassifiedsMetro("nyc")).toBe("new-york");
    expect(normalizeClassifiedsMetro("NYC")).toBe("new-york");
  });

  it("maps LA variants to la", () => {
    expect(normalizeClassifiedsMetro("los-angeles")).toBe("la");
    expect(normalizeClassifiedsMetro("los_angeles")).toBe("la");
    expect(normalizeClassifiedsMetro("Los Angeles")).toBe("la");
  });

  it("maps Bay Area variants", () => {
    expect(normalizeClassifiedsMetro("bay-area")).toBe("bay-area");
    expect(normalizeClassifiedsMetro("bay_area")).toBe("bay-area");
    expect(normalizeClassifiedsMetro("Bay Area")).toBe("bay-area");
    expect(normalizeClassifiedsMetro("san-francisco")).toBe("bay-area");
  });

  it("maps DC variants", () => {
    expect(normalizeClassifiedsMetro("washington-dc")).toBe("dc");
    expect(normalizeClassifiedsMetro("washington_dc")).toBe("dc");
    expect(normalizeClassifiedsMetro("dc")).toBe("dc");
  });

  it("maps South Florida / Miami", () => {
    expect(normalizeClassifiedsMetro("south-florida")).toBe("south-florida");
    expect(normalizeClassifiedsMetro("south_florida")).toBe("south-florida");
    expect(normalizeClassifiedsMetro("miami")).toBe("south-florida");
  });

  it("passes through single-word metros unchanged", () => {
    expect(normalizeClassifiedsMetro("chicago")).toBe("chicago");
    expect(normalizeClassifiedsMetro("houston")).toBe("houston");
    expect(normalizeClassifiedsMetro("austin")).toBe("austin");
  });
});

describe("normalizeEventsMetro", () => {
  it("maps slugs to display names", () => {
    expect(normalizeEventsMetro("bay-area")).toBe("Bay Area");
    expect(normalizeEventsMetro("bay_area")).toBe("Bay Area");
    expect(normalizeEventsMetro("los-angeles")).toBe("LA");
    expect(normalizeEventsMetro("new-york")).toBe("New York");
    expect(normalizeEventsMetro("nyc")).toBe("New York");
    expect(normalizeEventsMetro("dc")).toBe("DC");
  });

  it("maps miami to South Florida", () => {
    expect(normalizeEventsMetro("miami")).toBe("South Florida");
    expect(normalizeEventsMetro("south-florida")).toBe("South Florida");
  });

  it("maps NJ variants", () => {
    expect(normalizeEventsMetro("new-jersey")).toBe("NJ");
    expect(normalizeEventsMetro("nj")).toBe("NJ");
  });

  it("title-cases unknown metros", () => {
    expect(normalizeEventsMetro("some-new-city")).toBe("Some New City");
  });
});

describe("resolveCategory", () => {
  it("resolves food-grocery to Food & Grocery", () => {
    expect(resolveCategory("food-grocery")).toEqual(["Food & Grocery"]);
  });

  it("resolves legacy slugs", () => {
    expect(resolveCategory("professional")).toEqual(["Money, Legal & Documents"]);
    expect(resolveCategory("financial")).toEqual(["Money, Legal & Documents"]);
    expect(resolveCategory("culture-faith")).toEqual(["Faith & Community"]);
    expect(resolveCategory("learning")).toEqual(["Kids & Learning"]);
  });

  it("resolves new 12-category slugs", () => {
    expect(resolveCategory("kids-learning")).toEqual(["Kids & Learning"]);
    expect(resolveCategory("health-wellness")).toEqual(["Health & Wellness"]);
    expect(resolveCategory("wedding-events")).toEqual(["Wedding & Events"]);
    expect(resolveCategory("money-legal")).toEqual(["Money, Legal & Documents"]);
    expect(resolveCategory("faith-community")).toEqual(["Faith & Community"]);
    expect(resolveCategory("electronics")).toEqual(["Electronics & Repair"]);
    expect(resolveCategory("real-estate")).toEqual(["Real Estate"]);
    expect(resolveCategory("beauty")).toEqual(["Beauty & Personal"]);
    expect(resolveCategory("education")).toEqual(["Education Institutes"]);
  });

  it("returns null for unknown slugs", () => {
    expect(resolveCategory("unknown-category")).toBeNull();
    expect(resolveCategory("")).toBeNull();
  });
});
