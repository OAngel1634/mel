import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/jetbrains-mono";
import "./index.css";
import App from "./App.tsx";
import { Splash } from "./Splash.tsx";

const isSplash = window.location.hash === "#splash";

createRoot(document.getElementById("root")!).render(
  <StrictMode>{isSplash ? <Splash /> : <App />}</StrictMode>,
);
