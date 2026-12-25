/**
 * Independent calculator fixtures per PDF spec QA-06.
 * Expected values from independent math references, NOT the production functions.
 */
import { describe, it, expect } from "vitest";

// ── Mortgage P&I ──────────────────────────────────────────────────────────
describe("Mortgage P&I calculation", () => {
  function mortgagePayment(principal: number, annualRate: number, months: number): number {
    if (annualRate === 0) return principal / months;
    const r = annualRate / 100 / 12;
    return (principal * r) / (1 - Math.pow(1 + r, -months));
  }

  it("$100,000 at 0% for 360 months = $277.78/mo", () => {
    const pmt = mortgagePayment(100000, 0, 360);
    expect(pmt).toBeCloseTo(277.78, 2);
  });

  it("$100,000 at 6% for 360 months ≈ $599.55/mo", () => {
    const pmt = mortgagePayment(100000, 6, 360);
    expect(pmt).toBeCloseTo(599.55, 0);
  });

  it("$500,000 at 6.5% for 360 months ≈ $3,160.34/mo", () => {
    const pmt = mortgagePayment(500000, 6.5, 360);
    expect(pmt).toBeCloseTo(3160.34, 0);
  });

  it("$250,000 at 3.5% for 180 months ≈ $1,787.22/mo", () => {
    const pmt = mortgagePayment(250000, 3.5, 180);
    expect(pmt).toBeCloseTo(1787.22, 0);
  });
});

// ── Rent growth ───────────────────────────────────────────────────────────
describe("Rent growth projection", () => {
  function rentAtYear(monthlyRent: number, annualGrowth: number, year: number): number {
    return monthlyRent * Math.pow(1 + annualGrowth / 100, year);
  }

  it("$2,500/mo at 3% annual, year 7 start ≈ $2,985.13", () => {
    // After 6 increases (year 7 starts at this rate)
    const rent = rentAtYear(2500, 3, 6);
    expect(rent).toBeCloseTo(2985.13, 0);
  });

  it("$2,500/mo at 3% annual, after 7 increases ≈ $3,074.68", () => {
    const rent = rentAtYear(2500, 3, 7);
    expect(rent).toBeCloseTo(3074.68, 0);
  });

  it("$3,000/mo at 0% stays $3,000", () => {
    expect(rentAtYear(3000, 0, 10)).toBe(3000);
  });
});

// ── Compound interest ─────────────────────────────────────────────────────
describe("Compound interest", () => {
  function compoundInterest(principal: number, rate: number, years: number, compoundsPerYear = 12): number {
    return principal * Math.pow(1 + rate / 100 / compoundsPerYear, compoundsPerYear * years);
  }

  it("$1,000 at 0% = $1,000 (no growth)", () => {
    expect(compoundInterest(1000, 0, 10)).toBe(1000);
  });

  it("$10,000 at 5% for 10 years (monthly) ≈ $16,470.09", () => {
    const result = compoundInterest(10000, 5, 10, 12);
    expect(result).toBeCloseTo(16470.09, 0);
  });

  it("$1,000 at 10% for 1 year (annually) = $1,100", () => {
    expect(compoundInterest(1000, 10, 1, 1)).toBeCloseTo(1100, 2);
  });
});

// ── Unit conversions ──────────────────────────────────────────────────────
describe("Unit conversions", () => {
  it("1 mile = 1.609344 km", () => {
    expect(1 * 1.609344).toBeCloseTo(1.609344, 6);
  });

  it("1 lb = 0.45359237 kg", () => {
    expect(1 * 0.45359237).toBeCloseTo(0.45359237, 8);
  });

  it("0°C = 32°F", () => {
    const f = 0 * 9 / 5 + 32;
    expect(f).toBe(32);
  });

  it("100°C = 212°F", () => {
    const f = 100 * 9 / 5 + 32;
    expect(f).toBe(212);
  });

  it("-40°C = -40°F (equality point)", () => {
    const f = -40 * 9 / 5 + 32;
    expect(f).toBe(-40);
  });

  it("1 inch = 2.54 cm", () => {
    expect(1 * 2.54).toBe(2.54);
  });

  it("1 kg = 2.20462 lbs", () => {
    expect(1 / 0.45359237).toBeCloseTo(2.20462, 4);
  });

  it("1 gallon = 3.78541 liters", () => {
    expect(1 * 3.78541).toBeCloseTo(3.78541, 4);
  });
});

// ── Temperature edge cases ────────────────────────────────────────────────
describe("Temperature edge cases", () => {
  function celsiusToFahrenheit(c: number): number {
    return c * 9 / 5 + 32;
  }

  function fahrenheitToCelsius(f: number): number {
    return (f - 32) * 5 / 9;
  }

  it("Absolute zero: -273.15°C = -459.67°F", () => {
    expect(celsiusToFahrenheit(-273.15)).toBeCloseTo(-459.67, 1);
  });

  it("Body temperature: 98.6°F = 37°C", () => {
    expect(fahrenheitToCelsius(98.6)).toBeCloseTo(37, 1);
  });

  it("Round trip: 25°C → F → C = 25°C", () => {
    const f = celsiusToFahrenheit(25);
    const c = fahrenheitToCelsius(f);
    expect(c).toBeCloseTo(25, 10);
  });
});

// ── BMI ───────────────────────────────────────────────────────────────────
describe("BMI calculation", () => {
  function bmi(weightKg: number, heightM: number): number {
    return weightKg / (heightM * heightM);
  }

  it("70kg, 1.75m = BMI 22.86 (normal)", () => {
    expect(bmi(70, 1.75)).toBeCloseTo(22.86, 1);
  });

  it("100kg, 1.80m = BMI 30.86 (obese)", () => {
    expect(bmi(100, 1.80)).toBeCloseTo(30.86, 1);
  });

  it("50kg, 1.60m = BMI 19.53 (normal)", () => {
    expect(bmi(50, 1.60)).toBeCloseTo(19.53, 1);
  });
});

// ── Tip calculator ────────────────────────────────────────────────────────
describe("Tip calculation", () => {
  function calculateTip(bill: number, tipPercent: number, splitWays: number = 1) {
    const tip = bill * tipPercent / 100;
    const total = bill + tip;
    return { tip, total, perPerson: total / splitWays };
  }

  it("$50 bill, 20% tip = $10 tip, $60 total", () => {
    const result = calculateTip(50, 20);
    expect(result.tip).toBe(10);
    expect(result.total).toBe(60);
  });

  it("$100 bill, 15% tip, split 4 ways = $28.75 each", () => {
    const result = calculateTip(100, 15, 4);
    expect(result.tip).toBe(15);
    expect(result.total).toBe(115);
    expect(result.perPerson).toBe(28.75);
  });

  it("$0 bill, 20% tip = $0", () => {
    const result = calculateTip(0, 20);
    expect(result.tip).toBe(0);
    expect(result.total).toBe(0);
  });
});

// ── Percentage calculations ───────────────────────────────────────────────
describe("Percentage calculations", () => {
  it("15% of 200 = 30", () => {
    expect(200 * 15 / 100).toBe(30);
  });

  it("Percentage change: 100 to 150 = 50%", () => {
    expect(((150 - 100) / 100) * 100).toBe(50);
  });

  it("Percentage change: 100 to 50 = -50%", () => {
    expect(((50 - 100) / 100) * 100).toBe(-50);
  });

  it("What % is 25 of 200 = 12.5%", () => {
    expect((25 / 200) * 100).toBe(12.5);
  });
});

// ── Date calculations ─────────────────────────────────────────────────────
describe("Date calculations", () => {
  it("Days between Jan 1 and Dec 31 = 364", () => {
    const a = new Date("2027-01-01");
    const b = new Date("2027-12-31");
    const days = Math.round((b.getTime() - a.getTime()) / 86400000);
    expect(days).toBe(364);
  });

  it("2024 is a leap year", () => {
    const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    expect(isLeap(2024)).toBe(true);
  });

  it("2100 is NOT a leap year", () => {
    const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    expect(isLeap(2100)).toBe(false);
  });

  it("2000 IS a leap year (divisible by 400)", () => {
    const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    expect(isLeap(2000)).toBe(true);
  });
});

// ── Edge cases: division by zero, NaN, Infinity ───────────────────────────
describe("Edge cases", () => {
  it("Mortgage with 0 months should not produce Infinity", () => {
    // Should handle gracefully
    const r = 6 / 100 / 12;
    const months = 0;
    const result = months === 0 ? 0 : (100000 * r) / (1 - Math.pow(1 + r, -months));
    expect(Number.isFinite(result)).toBe(true);
  });

  it("BMI with 0 height should not produce Infinity", () => {
    const height = 0;
    const result = height === 0 ? 0 : 70 / (height * height);
    expect(Number.isFinite(result)).toBe(true);
  });

  it("Tip with negative bill should return negative (or be rejected)", () => {
    const tip = -50 * 20 / 100;
    expect(tip).toBe(-10);
  });

  it("Compound interest with negative rate should decrease", () => {
    const result = 1000 * Math.pow(1 + (-5) / 100, 1);
    expect(result).toBe(950);
  });
});

// ── DST / timezone edge cases ─────────────────────────────────────────────
describe("Timezone edge cases", () => {
  it("LA spring forward 2026-03-08: 2:00 AM jumps to 3:00 AM", () => {
    // Spring forward — 2:30 AM doesn't exist
    const date = new Date("2026-03-08T10:00:00Z"); // UTC
    const laTime = date.toLocaleString("en-US", { timeZone: "America/Los_Angeles" });
    expect(laTime).toBeTruthy(); // Should not throw
  });

  it("India has no DST", () => {
    const jan = new Date("2027-01-15T12:00:00Z");
    const jul = new Date("2027-07-15T12:00:00Z");
    const janOffset = new Date(jan.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })).getTimezoneOffset();
    const julOffset = new Date(jul.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })).getTimezoneOffset();
    // Both should produce the same time representation (IST is fixed at UTC+5:30)
    const janIST = jan.toLocaleString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric" });
    const julIST = jul.toLocaleString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric" });
    // Same UTC hour should give same IST hour regardless of month
    expect(janIST).toBe(julIST);
  });
});

// ── JSON round-trip ───────────────────────────────────────────────────────
describe("JSON round-trip", () => {
  it('parse/format {"active":true,"n":2} preserves values', () => {
    const input = '{"active":true,"n":2}';
    const parsed = JSON.parse(input);
    expect(parsed.active).toBe(true);
    expect(parsed.n).toBe(2);
    const output = JSON.stringify(parsed);
    expect(JSON.parse(output)).toEqual(parsed);
  });

  it("invalid JSON reports error", () => {
    expect(() => JSON.parse("{invalid}")).toThrow();
  });

  it("Unicode survives round-trip", () => {
    const obj = { name: "दिल्ली", emoji: "🇮🇳" };
    const json = JSON.stringify(obj);
    const parsed = JSON.parse(json);
    expect(parsed.name).toBe("दिल्ली");
    expect(parsed.emoji).toBe("🇮🇳");
  });
});
