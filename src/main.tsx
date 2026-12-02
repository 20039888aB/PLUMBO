import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
import "./plumbo.css";
import "./multipage.css";
import "./booking.css";
import "./nav-effects.css";
import "./images.css";
import "./palette.css";
import "./account.css";
import "./account-menu.css";
import "./marketplace.css";
import "./admin-extra.css";

createRoot(document.getElementById("root")!).render(<App />);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  });
}
