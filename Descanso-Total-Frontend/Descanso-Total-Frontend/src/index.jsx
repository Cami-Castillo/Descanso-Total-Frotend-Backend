import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "bootstrap-icons/font/bootstrap-icons.css";

import "./styles-reserva.css";
import "./hotel-theme.css";

const estilosCuenta = document.createElement("link");

estilosCuenta.rel = "stylesheet";
estilosCuenta.href = "/styles/Cuenta-estilos.css";

document.head.appendChild(estilosCuenta);

createRoot(
    document.getElementById("root")
).render(<App />);