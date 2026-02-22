import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App";
import { registerServiceWorker, injectDynamicIcons } from "./utils/pwaIcons";

// Inject dynamic canvas-generated PWA icons
injectDynamicIcons();

// Register service worker for offline PWA support
registerServiceWorker();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
