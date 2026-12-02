/** Limits used for validation. */
export const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0, max: 40 }, // % per year
  months: { min: 1, max: 360 },
};

/**
 * Reducing-balance EMI:
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * r = monthly rate, n = number of monthly instalments.
 * A 0% rate is handled separately to avoid 0/0.
 */
export function calculateEmi(principal, annualRatePercent, months) {
  const r = annualRatePercent / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

/** Parse a raw input string. Returns NaN for blank or non-numeric text. */
export function parseNumber(raw) {
  const cleaned = String(raw).replace(/,/g, "").trim();
  return cleaned === "" ? NaN : Number(cleaned);
}

/** Returns an error message, or "" when the value is valid. */
export function validateField(name, raw) {
  const value = parseNumber(raw);
  const { min, max } = LIMITS[name];
  if (Number.isNaN(value)) return "Enter a number.";
  if (!Number.isFinite(value)) return "Enter a valid number.";
  if (value < min) return `Must be at least ${min.toLocaleString("en-IN")}.`;
  if (value > max) return `Must be at most ${max.toLocaleString("en-IN")}.`;
  if (name === "months" && !Number.isInteger(value)) return "Use whole months.";
  return "";
}