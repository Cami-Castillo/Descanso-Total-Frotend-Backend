
import React, { useState, useEffect } from "react";
import EstadoReserva from "../components/EstadoReserva";
import { api } from "../services/api";

export default function Page5() {

  const [codigo, setCodigo] = useState("");
  const [clave, setClave] = useState("");
  const [claveVerificada, setClaveVerificada] = useState("");
  const [reserva, setReserva] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [editar, setEditar] = useState(false);
  const [form, setForm] = useState({});
  const [catalogo, setCatalogo] = useState([]);
  const [cargando, setCargando] = useState(false);

  // Obtener el catálogo de habitaciones

  useEffect(() => {
    api("/habitaciones/catalogo")
      .then(setCatalogo)
      .catch(e => setError(e.message));
  }, []);

  // Consultar una reserva mediante código y clave privada

  async function consultar(e) {

    e.preventDefault();

    setReserva(null);
    setEditar(false);
    setError("");
    setMensaje("");
    setClaveVerificada("");

    if (!codigo.trim() || !clave.trim()) {
      setError("Ingresa el código y la clave privada.");
      return;
    }

    const codigoConsulta = codigo.trim().toUpperCase();
    const claveConsulta = clave.trim();

    setCargando(true);

    try {

      const encontrada = await api(
        "/reservas/consulta",
        "POST",
        {
          codigo: codigoConsulta,
          clave: claveConsulta
        }
      );

      setReserva(encontrada);
      setForm(encontrada);
      setClaveVerificada(claveConsulta);

    } catch (e) {

      setReserva(null);
      setError(e.message || "Código o clave incorrectos.");

    } finally {

      setCargando(false);

    }
  }

  // Modificar los datos de la estadía

  async function guardar(e) {

    e.preventDefault();

    setError("");
    setMensaje("");

    if (!reserva || !claveVerificada) {
      setError("Debes consultar primero tu reserva.");
      return;
    }

    if (!form.entrada || !form.salida
        || form.salida <= form.entrada) {

      setError("Ingresa fechas válidas.");
      return;
    }

    if (Number(form.huespedes) < 1
        || !Number.isInteger(Number(form.huespedes))) {

      setError("Cantidad de huéspedes inválida.");
      return;
    }

    setCargando(true);

    try {

      const nueva = await api(
        "/reservas/modificar",
        "POST",
        {
          codigo: reserva.codigo,
          clave: claveVerificada,
          reserva: {
            entrada: form.entrada,
            salida: form.salida,
            huespedes: Number(form.huespedes),
            habitacion: form.habitacion
          }
        }
      );

      setReserva(nueva);
      setForm(nueva);
      setEditar(false);
      setMensaje("Reserva modificada correctamente.");

    } catch (e) {

      setError(e.message);

    } finally {

      setCargando(false);

    }
  }

  // Limpiar la consulta cuando cambian los datos de acceso

  function limpiarConsulta() {

    setReserva(null);
    setEditar(false);
    setClaveVerificada("");
    setMensaje("");
    setError("");
  }

  return (

    <main className="container py-4">

      <h1>Consultar mi reserva</h1>

      <p>
        Ingresa el código y la clave privada que recibiste
        al solicitar tu reserva.
      </p>

      <form onSubmit={consultar} className="row g-3">

        <div className="col-md-5">

          <label className="form-label" htmlFor="codigo">
            Código de reserva
          </label>

          <input
            className="form-control"
            id="codigo"
            value={codigo}
            onChange={(e) => {
              setCodigo(e.target.value);
              limpiarConsulta();
            }}
            placeholder="DT-123456"
            disabled={cargando}
            required
          />

        </div>

        <div className="col-md-5">

          <label className="form-label" htmlFor="clave">
            Clave privada
          </label>

          <input
            className="form-control"
            id="clave"
            type="password"
            value={clave}
            onChange={(e) => {
              setClave(e.target.value);
              limpiarConsulta();
            }}
            placeholder="Ingresa tu clave privada"
            disabled={cargando}
            required
          />

        </div>

        <div className="col-md-2 d-flex align-items-end">

          <button
            className="btn btn-primary w-100"
            type="submit"
            disabled={cargando}
          >
            {cargando ? "Consultando..." : "Consultar"}
          </button>

        </div>

      </form>

      {error && (
        <p role="alert" className="alert alert-danger mt-3">
          {error}
        </p>
      )}

      {mensaje && (
        <p role="status" className="alert alert-success mt-3">
          {mensaje}
        </p>
      )}

      <EstadoReserva reserva={reserva} />

      {reserva &&
        ["Solicitada", "Confirmada"].includes(reserva.estado) && (

          <>

            <button
              className="btn btn-outline-primary mt-3"
              onClick={() => setEditar(!editar)}
              disabled={cargando}
            >
              {editar ? "Cerrar edición" : "Modificar reserva"}
            </button>

            {editar && (

              <form onSubmit={guardar} className="row g-3 mt-2">

                <div className="col-md-6">

                  <label className="form-label">
                    Entrada

                    <input
                      className="form-control"
                      type="date"
                      value={form.entrada || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          entrada: e.target.value
                        })
                      }
                      required
                    />

                  </label>

                </div>

                <div className="col-md-6">

                  <label className="form-label">
                    Salida

                    <input
                      className="form-control"
                      type="date"
                      value={form.salida || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          salida: e.target.value
                        })
                      }
                      required
                    />

                  </label>

                </div>

                <div className="col-md-6">

                  <label className="form-label">
                    Huéspedes

                    <input
                      className="form-control"
                      type="number"
                      min="1"
                      max="4"
                      value={form.huespedes || 1}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          huespedes: e.target.value
                        })
                      }
                      required
                    />

                  </label>

                </div>

                <div className="col-md-6">

                  <label className="form-label">
                    Habitación

                    <select
                      className="form-select"
                      value={form.habitacion || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          habitacion: e.target.value
                        })
                      }
                    >

                      {catalogo
                        .filter(h =>
                          h.estado === "Disponible"
                          || h.nombre === reserva.habitacion
                        )
                        .map(h => (

                          <option
                            key={h.codigo}
                            value={h.nombre}
                          >
                            {h.nombre}
                          </option>

                        ))}

                    </select>

                  </label>

                </div>

                <div>

                  <button
                    className="btn btn-success"
                    type="submit"
                    disabled={cargando}
                  >
                    Guardar cambios
                  </button>

                </div>

              </form>

            )}

          </>

        )}

    </main>
  );
}
