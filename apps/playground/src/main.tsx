import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@ads/css";
import { App } from "./App";
import { OrdersDashboard } from "./examples/OrdersDashboard";
import "./styles.css";

const example = new URLSearchParams(location.search).get("example");

createRoot(document.getElementById("root")!).render(
  <StrictMode>{example === "dashboard" ? <OrdersDashboard /> : <App />}</StrictMode>
);
