import "@fontsource-variable/onest/index.css";
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import "./world.css";
import "./refine.css";
import "./layout.css";
import "./welcome.css";
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
