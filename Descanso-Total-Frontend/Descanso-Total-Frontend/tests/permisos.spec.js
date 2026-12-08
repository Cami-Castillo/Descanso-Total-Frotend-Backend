import { describe, it, expect } from "vitest";
import { permitido, inicioRol, esPersonal, rutasPublicas } from "../src/routes/permisos";
describe("Permisos de navegación", () => {
    it.each(rutasPublicas)("permite acceso público a %s", ruta => expect(permitido(ruta, undefined)).toBe(true));
    it.each(["ADMIN", "RECEPCION", "CLIENTE"])("permite reservar a %s", rol => expect(permitido("/rf02-registrar-reserva", rol)).toBe(true));
    it.each(["CLIENTE", "LIMPIEZA", undefined])("impide administración a %s", rol => expect(permitido("/admin/usuarios", rol)).toBe(false));
    it("permite administración al administrador", () => expect(permitido("/admin/usuarios", "ADMIN")).toBe(true));
    it("rechaza ruta desconocida", () => expect(permitido("/desconocida", "ADMIN")).toBe(false));
    it("permite limpieza al personal asignado", () => expect(permitido("/rf08-gestionar-limpieza", "LIMPIEZA")).toBe(true));
    it("distingue personal de cliente", () => {expect(esPersonal("RECEPCION")).toBe(true); expect(esPersonal("CLIENTE")).toBe(false);});
    it.each([["ADMIN","/rf06-gestionar-reservas"],["RECEPCION","/rf06-gestionar-reservas"],["LIMPIEZA","/rf08-gestionar-limpieza"],["CLIENTE","/"],[undefined,"/"]])("inicio de %s", (rol,ruta) => expect(inicioRol(rol)).toBe(ruta));
});
