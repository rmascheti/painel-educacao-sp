import "@fontsource-variable/archivo/standard.css";
import "@fontsource-variable/inter/wght.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./estilo.css";

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
