import { useId, useMemo, useState } from "react";
import { calculateEmi, parseNumber, validateField } from "./emi.js";

/**
 * Props (all optional):
 *   defaultAmount, defaultRate, defaultTenure, defaultTenureUnit ("years" | "months")
 *   currency, locale – passed to Intl.NumberFormat (default INR / en-IN)
 */
export default function EmiCalculator({
  defaultAmount = 1000000,
  defaultRate = 8.5,
  defaultTenure = 20,
  defaultTenureUnit = "years",
  currency = "INR",
  locale = "en-IN",
}) {
  const [amount, setAmount] = useState(String(defaultAmount));
  const [rate, setRate] = useState(String(defaultRate));
  const [tenure, setTenure] = useState(String(defaultTenure));
  const [unit, setUnit] = useState(defaultTenureUnit);
  const [touched, setTouched] = useState({});

  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }),
    [locale, currency]
  );

  const tenureMonths =
    unit === "years" ? parseNumber(tenure) * 12 : parseNumber(tenure);

  const errors = {
    amount: validateField("amount", amount),
    rate: validateField("rate", rate),
    tenure: validateField("months", String(tenureMonths)),
  };

  // Friendlier tenure messages when the unit is years
  if (errors.tenure && unit === "years") {
    errors.tenure = Number.isNaN(tenureMonths)
      ? "Enter a number."
      : tenureMonths < 1
      ? "Must be at least 1 month (about 0.09 years)."
      : tenureMonths > 360
      ? "Must be at most 30 years."
      : "Tenure must be a whole number of months.";
  }

  const isValid = !errors.amount && !errors.rate && !errors.tenure;
  const result = isValid
    ? calculateEmi(parseNumber(amount), parseNumber(rate), tenureMonths)
    : null;
  const principalPct = result
    ? (parseNumber(amount) / result.totalPayment) * 100
    : 0;

  const touch = (name) => setTouched((t) => ({ ...t, [name]: true }));

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eaf0ee] px-4 py-6 font-serif text-[#14262b] dark:bg-[#0f1c1f] dark:text-[#e8f0ee]">
      <section className="w-full max-w-3xl" aria-labelledby="emi-title">
        <h1 id="emi-title" className="mb-5 text-3xl font-semibold tracking-tight">
          Loan EMI calculator
        </h1>

        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Inputs */}
          <form
            className="grid min-w-0 grid-cols-1 gap-5 rounded-xl border border-[#c9d5d2] bg-white p-6 dark:border-[#2d444a] dark:bg-[#17282c]"
            onSubmit={(e) => e.preventDefault()}
            noValidate
          >
            <Field
              label="Loan amount"
              value={amount}
              onChange={setAmount}
              onBlur={() => touch("amount")}
              error={touched.amount && errors.amount}
              prefix={currency}
            />
            <Field
              label="Interest rate (per year)"
              value={rate}
              onChange={setRate}
              onBlur={() => touch("rate")}
              error={touched.rate && errors.rate}
              suffix="%"
            />
            <Field
              label="Tenure"
              value={tenure}
              onChange={setTenure}
              onBlur={() => touch("tenure")}
              error={touched.tenure && errors.tenure}
              extra={
                <div
                  className="flex h-full overflow-hidden rounded-md border border-[#c9d5d2] dark:border-[#2d444a]"
                  role="group"
                  aria-label="Tenure unit"
                >
                  {["years", "months"].map((u) => (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={unit === u}
                      onClick={() => setUnit(u)}
                      className={`px-3 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 ${
                        unit === u
                          ? "bg-[#14262b] text-white dark:bg-[#e8f0ee] dark:text-[#0f1c1f]"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              }
            />
          </form>

          {/* Results */}
          <div
            className="flex min-w-0 flex-col justify-center rounded-xl border border-[#c9d5d2] bg-white p-6 dark:border-[#2d444a] dark:bg-[#17282c]"
            aria-live="polite"
          >
            {result ? (
              <>
                <p className="text-sm text-slate-600 dark:text-slate-400">Monthly EMI</p>
                <p className="mb-4 text-4xl font-semibold leading-tight tracking-tight tabular-nums sm:text-5xl">
                  {money.format(result.emi)}
                </p>

                <div
                  className="flex h-3.5 overflow-hidden rounded-full bg-[#c9d5d2] dark:bg-[#2d444a]"
                  role="img"
                  aria-label={`${principalPct.toFixed(0)}% principal, ${(100 - principalPct).toFixed(0)}% interest`}
                >
                  <span
                    className="bg-[#1f6f78] transition-[width] duration-300 motion-reduce:transition-none dark:bg-[#4fb3bd]"
                    style={{ width: `${principalPct}%` }}
                  />
                  <span
                    className="bg-[#d9962b] transition-[width] duration-300 motion-reduce:transition-none dark:bg-[#f0b34f]"
                    style={{ width: `${100 - principalPct}%` }}
                  />
                </div>

                <dl className="mt-5 grid gap-2.5">
                  <Row
                    dot="bg-[#1f6f78] dark:bg-[#4fb3bd]"
                    label="Principal"
                    value={money.format(parseNumber(amount))}
                  />
                  <Row
                    dot="bg-[#d9962b] dark:bg-[#f0b34f]"
                    label="Total interest"
                    value={money.format(result.totalInterest)}
                  />
                  <div className="flex justify-between gap-3 border-t border-[#c9d5d2] pt-2.5 dark:border-[#2d444a]">
                    <dt>Total payable</dt>
                    <dd className="font-semibold tabular-nums">
                      {money.format(result.totalPayment)}
                    </dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="text-slate-600 dark:text-slate-400">
                Fix the highlighted fields to see your monthly EMI.
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function Row({ dot, label, value }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
        <i className={`inline-block h-2.5 w-2.5 rounded-full ${dot}`} />
        {label}
      </dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
function Field({ label, value, onChange, onBlur, error, prefix, suffix, extra }) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm text-slate-600 dark:text-slate-400">
        {label}
      </label>
      <div className="flex flex-wrap items-stretch gap-2.5">
        <div
          className={`flex min-w-0 flex-1 basis-40 items-center gap-2 rounded-md border bg-[#eaf0ee] px-3 focus-within:ring-2 focus-within:ring-blue-600 dark:bg-[#0f1c1f] ${
            error
              ? "border-red-700 dark:border-red-400"
              : "border-[#c9d5d2] dark:border-[#2d444a]"
          }`}
        >
          {prefix && (
            <span className="shrink-0 text-sm text-slate-600 dark:text-slate-400">{prefix}</span>
          )}
          <input
            id={id}
            type="text"
            inputMode="decimal"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? errId : undefined}
            className="w-full min-w-0 flex-1 bg-transparent py-2.5 text-lg tabular-nums outline-none"
          />
          {suffix && (
            <span className="shrink-0 text-sm text-slate-600 dark:text-slate-400">{suffix}</span>
          )}
        </div>
        {extra && <div className="shrink-0">{extra}</div>}
      </div>
      {error && (
        <p id={errId} role="alert" className="mt-1.5 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

    
