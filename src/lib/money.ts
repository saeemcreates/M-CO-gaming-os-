/**
 * Money helpers. All amounts in the system are integer paise (1 INR = 100 paise).
 * Never store or compute money as floating point rupees.
 */
export type Paise = number;

export function assertPaise(value: number): asserts value is Paise {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`Money must be an integer number of paise, got ${value}`);
  }
}

export function rupeesToPaise(rupees: number | string): Paise {
  const text = typeof rupees === "number" ? rupees.toFixed(2) : rupees.trim();
  if (!/^-?\d+(\.\d{1,2})?$/.test(text)) {
    throw new RangeError(`Invalid rupee amount: ${rupees}`);
  }
  const negative = text.startsWith("-");
  const [whole, fraction = ""] = text.replace("-", "").split(".");
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return negative ? -paise : paise;
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats paise as Indian rupees, e.g. 123456 -> "₹1,234.56". */
export function formatINR(paise: Paise): string {
  assertPaise(paise);
  return inrFormatter.format(paise / 100);
}
