
import React, { useState } from "react";
import EstadoReserva from "../components/EstadoReserva";
import { api } from "../services/api";

export default function Page7() {

  const [codigo, setCodigo] = useState("");
  const [clave, setClave] = useState("");
  const [claveVerificada, setClaveVerificada] = useState("");
  const [reserva, setReserva] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  // Limpiar los datos de la consulta

  function limpiarConsulta() {
    setReserva(null);
    setClaveVerificada("");
    setError("");
  }

  // Buscar reserva

  async function consultar(e) {

    e.preventDefault();

    limpiarConsulta();

    if (!codigo.trim() || !clave.trim()) {
      setError("Ingresa el código y la clave privada.");
      return;
    }

    setCargando(true);

    try {

      const encontrada = await api(
        "/reservas/consulta",
        "POST",
        {
          codigo: codigo.trim().toUpperCase(),
          clave: clave.trim()
        }
      );

      setReserva(encontrada);
      setClaveVerificada(clave.trim());

    } catch (e) {

      setError(e.message || "Código o clave incorrectos.");

    } finally {

      setCargando(false);
    }
  }

  // Cancelar la reserva

  async function cancelar() {

    if (!reserva || !claveVerificada) {
      return;
    }

    setError("");
    setCargando(true);

    try {

      const cancelada = await api(
        "/reservas/cancelar",
        "POST",
        {
          codigo: reserva.codigo,
          clave: claveVerificada
        }
      );

      setReserva(cancelada);

    } catch (e) {

      setError(e.message);

    } finally {

      setCargando(false);
    }
  }

  return (

    <main className="container py-4">

      <h1>Cancelar reserva</h1>

      <p>
        Ingresa el código y la clave privada de tu reserva.
      </p>

      <form onSubmit={consultar} className="row g-2">

        <div className="col-md-5">

          <label
            htmlFor="buscarCancelar"
            className="form-label"
          >
            Código de reserva
          </label>

          <input
            id="buscarCancelar"
            value={codigo}
            className="form-control"
            onChange={(e) => {
              setCodigo(e.target.value);
              limpiarConsulta();
            }}
            placeholder="DT-123456"
            disabled={cargando}
            required
          />

        </div>

        <div className="col-md-4">

          <label
            htmlFor="claveCancelar"
            className="form-label"
          >
            Clave privada
          </label>

          <input
            id="claveCancelar"
            type="password"
            value={clave}
            className="form-control"
            onChange={(e) => {
              setClave(e.target.value);
              limpiarConsulta();
            }}
            placeholder="Ingresa tu clave privada"
            disabled={cargando}
            required
          />

        </div>

        <div className="col-md-3 d-flex align-items-end">

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={cargando}
          >
            Buscar reserva
          </button>

        </div>

      </form>

      {error && (

        <div role="alert" className="alert alert-danger mt-3">
          {error}
        </div>

      )}

      <EstadoReserva reserva={reserva} />

      {reserva &&
        ["Solicitada", "Confirmada"].includes(reserva.estado) && (

          <button
            type="button"
            className="btn btn-danger mt-3"
            onClick={cancelar}
            disabled={cargando}
          >
            {cargando
              ? "Procesando..."
              : "Confirmar cancelación"}
          </button>

        )}

      {reserva?.estado === "Cancelada" && (

        <p className="alert alert-success mt-3">
          La reserva está cancelada.
        </p>

      )}

    </main>
  );
}
