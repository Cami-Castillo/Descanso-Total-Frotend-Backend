import React, { useEffect, useState } from "react";
import { api, detalle } from "../services/api";

export default function Page9() {
  const [codigo, setCodigo] = useState("");
  const [reserva, setReserva] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/styles/RF07-Check-in-estilos.css";
    link.setAttribute("data-page-style", "");
    document.head.appendChild(link);
    return () => link.remove();
  }, []);

  async function buscarReserva(event) {
    event.preventDefault();
    setReserva(null);
    setOcupado(true);
    try {
      setReserva(await detalle(codigo));
      setMensaje("Reserva encontrada.");
      setError(false);
    } catch (e) {
      setMensaje(e.message);
      setError(true);
    } finally { setOcupado(false); }
  }

  async function registrarCheckin() {
    if (!reserva || ocupado) return;
    if (reserva.estado !== "Confirmada") {
      setMensaje("La reserva debe estar confirmada.");
      setError(true);
      return;
    }
    setOcupado(true);
    try {
      // El backend valida fechas, limpieza, estado y permisos en una transacción.
      const actual = await api("/reservas/" + encodeURIComponent(reserva.codigo) + "/estado/check-in", "PUT");
      setReserva(actual);
      setMensaje("Check-in registrado correctamente.");
      setError(false);
    } catch (e) {
      setMensaje(e.message);
      setError(true);
    } finally { setOcupado(false); }
  }

  return (
    <main className="container py-4">
      <h1>Check-in</h1>
      <p className="text-center">Validar la reserva y registrar el ingreso del huésped.</p>
      <div className="card shadow-sm mx-auto" style={{ maxWidth: 650 }}>
        <div className="card-body">
          <h2 className="h5">Buscar reserva</h2>
          <form onSubmit={buscarReserva} className="row g-3">
            <div className="col-md-8">
              <label htmlFor="codigoCheckin" className="form-label">Código de reserva</label>
              <input id="codigoCheckin" className="form-control" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ej: DT-713120" required disabled={ocupado} />
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <button type="submit" className="btn btn-primary w-100" disabled={ocupado}>Buscar</button>
            </div>
          </form>
          {mensaje && <p role="status" className={error ? "mt-3 text-danger" : "mt-3 text-success"}>{mensaje}</p>}
          {reserva && (
            <div className="mt-4">
              <h2 className="h5">Detalle de la reserva</h2>
              <p><strong>Código:</strong> {reserva.codigo}</p>
              <p><strong>Huésped:</strong> {reserva.nombre} {reserva.apellido}</p>
              <p><strong>Habitación:</strong> {reserva.habitacion}</p>
              <p><strong>Entrada:</strong> {reserva.entrada}</p>
              <p><strong>Salida:</strong> {reserva.salida}</p>
              <p><strong>Estado:</strong> {reserva.estado}</p>
              <button type="button" className="btn btn-success" onClick={registrarCheckin} disabled={ocupado || reserva.estado !== "Confirmada"}>Registrar check-in</button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
