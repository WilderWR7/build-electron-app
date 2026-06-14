import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { HashRouter } from "react-router";
import AppRouter from "./routes/AppRouter.tsx";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <HashRouter>
        <AppRouter />
      </HashRouter>
    </StrictMode>
);
