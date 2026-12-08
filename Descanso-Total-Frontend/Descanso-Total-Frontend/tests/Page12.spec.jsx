
import React from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";

import {
    describe,
    it,
    expect,
    beforeEach,
    afterEach,
    vi
} from "vitest";

import Page12 from "../src/pages/Page12.jsx";
import { api } from "../src/services/api";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Simular las respuestas del backend

vi.mock("../src/services/api", () => ({
    api: vi.fn()
}));

describe("Page12 - Reportes", () => {

    let contenedor;
    let root;

    const reservasPrueba = [
        {
            codigo: "DT-101",
            nombre: "Ana",
            apellido: "Pérez",
            habitacion: "Habitación Simple",
            entrada: "2026-11-10",
            salida: "2026-11-12",
            estado: "Confirmada",
            total: 100000
        },
        {
            codigo: "DT-102",
            nombre: "Pedro",
            apellido: "Soto",
            habitacion: "Habitación Doble",
            entrada: "2026-11-15",
            salida: "2026-11-18",
            estado: "Cancelada",
            total: 80000
        }
    ];

    beforeEach(async () => {

        vi.resetAllMocks();

        api.mockImplementation(async (ruta, metodo = "GET") => {

            if (ruta === "/reportes/resumen") return {
                habitaciones: {total:80, disponibles:78, ocupadas:2, enLimpieza:0, porcentajeOcupacion:2.5},
                reservas: {total:2, solicitadas:0, confirmadas:1, canceladas:1, checkIn:0, checkOut:0},
                finanzas: {ingresos:100000, devoluciones:0, ingresosNetos:100000, cantidadPagos:1, cantidadDevoluciones:0},
                limpieza: {pendientes:0, enProceso:0, completadas:80},
                novedades: {total:0, pendientes:0, resueltas:0}
            };
            if (ruta === "/reportes" && metodo === "GET") {
                return reservasPrueba.map(r => ({ ...r }));
            }

            throw new Error("Solicitud no contemplada");
        });

        contenedor = document.createElement("div");

        document.body.appendChild(contenedor);

        root = createRoot(contenedor);

        await act(async () => {
            root.render(<Page12 />);
        });
        await act(async () => {
            [...contenedor.querySelectorAll("button")].find(b => b.textContent.trim() === "Reservas").click();
        });
    });

    afterEach(async () => {

        await act(async () => {
            root.unmount();
        });

        contenedor.remove();

        vi.restoreAllMocks();
    });

    // Simular el ingreso de una fecha

    function cambiarFecha(input, valor) {

        const setter = Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            "value"
        ).set;

        setter.call(input, valor);

        input.dispatchEvent(
            new Event("input", { bubbles: true })
        );
    }

    // Prueba 1: validar fechas obligatorias

    it("muestra un error si no se seleccionan fechas", async () => {

        const boton = contenedor.querySelector(
            "form button[type=submit]"
        );

        await act(async () => {
            boton.closest("form").dispatchEvent(new Event("submit", {bubbles:true, cancelable:true}));
        });

        expect(contenedor.textContent).toContain(
            "Debes seleccionar ambas fechas."
        );
    });

    // Prueba 2: estado inicial del componente

    it("no muestra el reporte antes de generar", () => {

        expect(contenedor.textContent).not.toContain(
            "Detalle de reservas"
        );
    });

    // Prueba 3: generar reporte mediante la API REST

    it("genera un reporte para el período seleccionado", async () => {

        const desde = contenedor.querySelector("#desde");
        const hasta = contenedor.querySelector("#hasta");

        await act(async () => {

            cambiarFecha(desde, "2026-11-01");

            cambiarFecha(hasta, "2026-11-30");
        });

        await act(async () => {

            contenedor.querySelector(
                "form button[type=submit]"
            ).closest("form").dispatchEvent(new Event("submit", {bubbles:true, cancelable:true}));
        });

        expect(
            api.mock.calls.some(
                llamada => llamada[0] === "/reportes"
            )
        ).toBe(true);

        expect(contenedor.textContent).toContain("DT-101");

        expect(contenedor.textContent).toContain("DT-102");

        expect(contenedor.textContent).toContain("$100.000");
    });

    // Prueba 4: rechazar fechas incorrectas

    it("rechaza un período con fechas incorrectas", async () => {

        const desde = contenedor.querySelector("#desde");
        const hasta = contenedor.querySelector("#hasta");

        await act(async () => {

            cambiarFecha(desde, "2026-11-20");

            cambiarFecha(hasta, "2026-11-10");
        });

        await act(async () => {

            contenedor.querySelector(
                "form button[type=submit]"
            ).closest("form").dispatchEvent(new Event("submit", {bubbles:true, cancelable:true}));
        });

        expect(contenedor.textContent).toContain(
            "La fecha final no puede ser anterior a la inicial."
        );

        expect(contenedor.textContent).not.toContain(
            "Detalle de reservas"
        );
    });

});
