import React from "react";
import { createRoot } from "react-dom/client";
import SellerDashboard from "./seller dashboard.jsx";
import "./App.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SellerDashboard />
  </React.StrictMode>
);
