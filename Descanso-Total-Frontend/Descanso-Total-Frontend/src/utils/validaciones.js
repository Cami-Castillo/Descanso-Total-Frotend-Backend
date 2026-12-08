export function normalizarRut(rut) {

    return String(rut || "")
        .trim()
        .replace(/\./g, "")
        .toUpperCase();
}

export function rutValido(rut) {

    rut = normalizarRut(rut);

    if (!/^\d{7,8}-[0-9K]$/.test(rut)) {
        return false;
    }

    const [numero, digito] = rut.split("-");

    let suma = 0;
    let factor = 2;

    for (let i = numero.length - 1; i >= 0; i--) {

        suma += Number(numero[i]) * factor;

        factor = factor === 7 ? 2 : factor + 1;
    }

    const resultado = 11 - suma % 11;

    const esperado =
        resultado === 11
            ? "0"
            : resultado === 10
                ? "K"
                : String(resultado);

    return digito === esperado;
}

export function telefonoValido(telefono) {

    return /^\d{9}$/.test(
        String(telefono || "").replace(/\s/g, "")
    );
}