
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";
  import { AccentProvider } from "./context/AccentContext";
  import { AppDataProvider } from "./context/AppDataContext";
  import { Toaster } from "./app/components/ui/sonner";

  createRoot(document.getElementById("root")!).render(
    <AccentProvider>
      <AppDataProvider>
        <App />
        <Toaster position="top-right" richColors closeButton />
      </AppDataProvider>
    </AccentProvider>
  );
  