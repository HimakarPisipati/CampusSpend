
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";
  import { AccentProvider } from "./context/AccentContext";
  import { AppDataProvider } from "./context/AppDataContext";

  createRoot(document.getElementById("root")!).render(
    <AccentProvider>
      <AppDataProvider>
        <App />
      </AppDataProvider>
    </AccentProvider>
  );
  