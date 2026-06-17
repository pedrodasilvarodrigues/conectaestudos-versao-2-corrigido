import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";
import { AccessibilityProvider } from "./contexts/AccessibilityContext.jsx";
import { installImageFallback } from "./utils/imageFallback.js";
import "./styles.css";

installImageFallback();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <AccessibilityProvider>
        <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
        <AuthProvider>
          <App />
        </AuthProvider>
        </BrowserRouter>
      </AccessibilityProvider>
    </ThemeProvider>
  </React.StrictMode>
);
