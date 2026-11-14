import React from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import "./style.css";
registerSW({
  immediate: true,
  onNeedRefresh() {
    window.dispatchEvent(new Event("farofa-update"));
  },
  onRegisterError() {
    window.dispatchEvent(new Event("farofa-offline-error"));
  },
});
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
