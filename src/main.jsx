import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import EmiCalculator from "./EmiCalculator.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <EmiCalculator />
  </StrictMode>
);