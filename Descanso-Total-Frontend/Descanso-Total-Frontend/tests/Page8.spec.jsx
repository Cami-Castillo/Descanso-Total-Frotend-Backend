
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

import Page8 from "../src/pages/Page8.jsx";
import { api } from "../src/services/api";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Simular la comunicación con el backend

vi.mock("../src/services/api", () => ({
    api: vi.fn()
}));

describe("Page8 - Gestión de reservas", () => {

    let contenedor;
    let root;
    let reservasPrueba;

    beforeEach(async () => {

        vi.resetAllMocks();
        vi.spyOn(window, "confirm").mockReturnValue(true);

        reservasPrueba = [
            {
                codigo: "DT-001",
                nombre: "Ana",
                apellido: "Pérez",
                habitacion: "Habitación Simple",
                entrada: "2026-11-10",
                salida: "2026-11-12",
                estado: "Solicitada"
            },
            {
                codigo: "DT-002",
                nombre: "Pedro",
                apellido: "Soto",
                habitacion: "Habitación Doble",
                entrada: "2026-11-15",
                salida: "2026-11-18",
                estado: "Confirmada"
            }
        ];

        api.mockImplementation(async (ruta, metodo = "GET") => {

            if (ruta === "/alertas") return [];
            if (ruta === "/reservas" && metodo === "GET") {
                return reservasPrueba;
            }

            if (
                ruta === "/reservas/DT-001/estado/confirmar"
                && metodo === "PUT"
            ) {

                reservasPrueba = reservasPrueba.map(r =>
                    r.codigo === "DT-001"
                        ? { ...r, estado: "Confirmada" }
                        : r
                );

                return reservasPrueba.find(
                    r => r.codigo === "DT-001"
                );
            }

            throw new Error("Solicitud no contemplada");
        });

        contenedor = document.createElement("div");

        document.body.appendChild(contenedor);

        root = createRoot(contenedor);

        await act(async () => {
            root.render(<Page8 />);
        });
    });

    afterEach(async () => {

        await act(async () => {
            root.unmount();
        });

        contenedor.remove();

        vi.restoreAllMocks();
    });

    // Prueba 1: listar reservas

    it("muestra las reservas en la tabla", () => {

        expect(contenedor.textContent).toContain("DT-001");

        expect(contenedor.textContent).toContain("DT-002");

        expect(api).toHaveBeenCalledWith("/reservas");
    });

    // Prueba 2: comprobar botón según estado

    it("muestra Confirmar solo en reservas solicitadas", () => {

        const botones = contenedor.querySelectorAll(
            "button.btn-success"
        );

        expect(botones.length).toBe(1);

        expect(botones[0].textContent).toContain(
            "Confirmar"
        );
    });

    // Prueba 3: confirmar una reserva

    it("confirma una reserva mediante la API REST", async () => {

        const boton = contenedor.querySelector(
            "button.btn-success"
        );

        expect(boton).not.toBeNull();

        await act(async () => {
            boton.click();
        });

        expect(api).toHaveBeenCalledWith(
            "/reservas/DT-001/estado/confirmar",
            "PUT",
            ...(
                api.mock.calls.find(
                    llamada =>
                        llamada[0] ===
                        "/reservas/DT-001/estado/confirmar"
                ) || []
            ).slice(2)
        );

        const actualizada = reservasPrueba.find(
            r => r.codigo === "DT-001"
        );

        expect(actualizada.estado).toBe("Confirmada");

        expect(
            contenedor.querySelectorAll("button.btn-success").length
        ).toBe(0);
    });

    // Prueba 4: manejar conflictos de disponibilidad

    it("mantiene la reserva solicitada si el backend rechaza la confirmación",
        async () => {

            const mensaje =
                "No se puede confirmar la reserva porque la habitación ya está asignada";

            api.mockImplementation(async (ruta, metodo = "GET") => {

                if (ruta === "/alertas") return [];
            if (ruta === "/reservas" && metodo === "GET") {
                    return reservasPrueba;
                }

                if (
                    ruta === "/reservas/DT-001/estado/confirmar"
                    && metodo === "PUT"
                ) {
                    throw new Error(mensaje);
                }

                throw new Error("Solicitud no contemplada");
            });

            const boton = contenedor.querySelector(
                "button.btn-success"
            );

            expect(boton).not.toBeNull();

            await act(async () => {
                boton.click();
            });

            const solicitada = reservasPrueba.find(
                r => r.codigo === "DT-001"
            );

            expect(solicitada.estado).toBe("Solicitada");

            expect(api).toHaveBeenCalledWith("/reservas/DT-001/estado/confirmar", "PUT");
            expect(contenedor.querySelector("button.btn-success")).not.toBeNull();
        }
    );

});
