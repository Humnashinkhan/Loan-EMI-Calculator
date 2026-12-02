# Loan EMI Calculator

A small React component that calculates the monthly EMI and total interest for a loan, with live results and input validation.

**Live demo:** _add your CodeSandbox or deployed link here_

## Features

- Inputs for loan amount, annual interest rate and tenure (switchable between years and months)
- Inline validation with clear error messages, shown after a field is touched
- Results stay hidden until every input is valid
- Outputs: monthly EMI, total interest, total payable, and a principal vs interest bar
- Handles a 0% interest rate and comma-formatted amounts such as `10,00,000`
- Responsive layout, light and dark theme (follows the system setting)
- Accessible: labelled inputs, `aria-invalid`, error messages announced with `role="alert"`, results in a live region

## Tech stack

- React (Vite)
- Tailwind CSS v4
- Vitest for unit tests

## Getting started

```bash
git clone https://github.com/Humnashinkhan/Loan-EMI-Calculator.git
cd Loan-EMI-Calculator
npm install
npm run dev
```

Open the URL printed in the terminal (usually http://localhost:5173).

Other commands:

```bash
npm test        # run unit tests
npm run build   # production build
npm run preview # preview the production build
```

## How the EMI is calculated

The calculator uses the standard reducing-balance formula:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

- `P` = loan amount (principal)
- `r` = monthly interest rate (annual rate ÷ 12 ÷ 100)
- `n` = number of monthly instalments

```
Total payable  = EMI × n
Total interest = Total payable − P
```

When the rate is 0%, the formula would divide by zero, so the EMI is simply `P / n`.

## Validation rules

| Field         | Rule                                       |
| ------------- | ------------------------------------------ |
| Loan amount   | 1,000 to 10,00,00,000                      |
| Interest rate | 0% to 40% per year                         |
| Tenure        | 1 to 360 months (30 years), whole months   |

Blank or non-numeric input is rejected. The limits are defined in `LIMITS` in `src/emi.js` and are easy to change.

## Project structure

```
src/
├── EmiCalculator.jsx   # UI component (inputs, validation messages, results)
├── emi.js              # EMI calculation, parsing and validation (no React)
├── emi.test.js         # Unit tests for the calculation and validation
├── index.css           # Tailwind import
└── main.jsx            # App entry point
```

Keeping the maths in `emi.js` separate from the UI makes it easy to test and reuse.

## Using the component

```jsx
import EmiCalculator from "./EmiCalculator.jsx";

<EmiCalculator
  defaultAmount={500000}
  defaultRate={9}
  defaultTenure={5}
  defaultTenureUnit="years"
  currency="INR"
  locale="en-IN"
/>
```

All props are optional.

## Notes

- Values are rounded for display only; calculations use full precision.
- Real lenders may show slightly different figures because of processing fees, EMI rounding or day-count conventions.
