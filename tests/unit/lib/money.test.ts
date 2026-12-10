import { describe, expect, it } from "vitest";
import { assertPaise, formatINR, rupeesToPaise } from "@/lib/money";

describe("money", () => {
  it("converts rupees to integer paise without float drift", () => {
    expect(rupeesToPaise("0.1")).toBe(10);
    expect(rupeesToPaise("199.99")).toBe(19999);
    expect(rupeesToPaise(0.1 + 0.2)).toBe(30);
    expect(rupeesToPaise("-5.5")).toBe(-550);
  });

  it("rejects malformed amounts", () => {
    expect(() => rupeesToPaise("1.234")).toThrow(RangeError);
    expect(() => rupeesToPaise("abc")).toThrow(RangeError);
  });

  it("refuses fractional paise", () => {
    expect(() => assertPaise(10.5)).toThrow(RangeError);
  });

  it("formats paise in Indian notation", () => {
    expect(formatINR(12345678)).toBe("₹1,23,456.78");
  });
});
