
import React, { useEffect, useState } from "react";
import { api } from "../services/api";

const SERVICIOS = [
  { nombre: "Desayuno", precio: 12000 },
  { nombre: "Spa", precio: 25000 },
  { nombre: "Cena", precio: 20000 },
  { nombre: "Estacionamiento", precio: 10000 }
];

const moneda = (valor) => "$" + valor.toLocaleString("es-CL");

export default function Page6() {

  const [codigo, setCodigo] = useState("");
  const [clave, setClave] = useState("");
  const [claveVerificada, setClaveVerificada] = useState("");
  const [reserva, setReserva] = useState(null);
  const [cantidades, setCantidades] = useState({});
  const [mensajeBusqueda, setMensajeBusqueda] = useState("");
  const [errorBusqueda, setErrorBusqueda] = useState(false);
  const [mensajeServicios, setMensajeServicios] = useState("");
  const [errorServicios, setErrorServicios] = useState(false);
  const [cargando, setCargando] = useState(false);

  // Cargar los estilos originales de la EV2

  useEffect(() => {

    const link = document.createElement("link");

    link.rel = "stylesheet";
    link.href = "/styles/RF04-Servicios adicionales-estilos.css";

    link.setAttribute("data-page-style", "");

    document.head.appendChild(link);

    return () => link.remove();

  }, []);

  // Calcular el total estimado de los servicios

  const totalServicios = SERVICIOS.reduce((total, servicio) => {

    const cantidad = Number(cantidades[servicio.nombre] || 0);

    return total + cantidad * servicio.precio;

  }, 0);

  // Limpiar los datos cuando cambia el código o la clave

  function limpiarConsulta() {

    setReserva(null);
    setClaveVerificada("");
    setCantidades({});
    setMensajeBusqueda("");
    setMensajeServicios("");
    setErrorBusqueda(false);
    setErrorServicios(false);
  }

  // Buscar una reserva mediante código y clave privada

  async function buscarReserva(event) {

    event.preventDefault();

    limpiarConsulta();

    const codigoBuscado = codigo.trim().toUpperCase();
    const claveBuscada = clave.trim();

    if (!codigoBuscado || !claveBuscada) {

      setMensajeBusqueda(
        "Debes ingresar el código y la clave privada."
      );

      setErrorBusqueda(true);
      return;
    }

    setCargando(true);

    try {

      const encontrada = await api(
        "/reservas/consulta",
        "POST",
        {
          codigo: codigoBuscado,
          clave: claveBuscada
        }
      );

      if (
        encontrada.estado !== "Confirmada" &&
        encontrada.estado !== "Check-in"
      ) {

        setMensajeBusqueda(
          "Solo puedes agregar servicios a una reserva confirmada o con check-in."
        );

        setErrorBusqueda(true);
        return;
      }

      const cantidadesGuardadas = {};

      if (encontrada.servicios) {

        encontrada.servicios.forEach((servicio) => {

          cantidadesGuardadas[servicio.nombre] =
            servicio.cantidad;

        });
      }

      setReserva(encontrada);
      setClaveVerificada(claveBuscada);
      setCantidades(cantidadesGuardadas);

      setMensajeBusqueda(
        "Reserva encontrada correctamente."
      );

      setErrorBusqueda(false);

    } catch (e) {

      setMensajeBusqueda(
        e.message || "Código o clave incorrectos."
      );

      setErrorBusqueda(true);

    } finally {

      setCargando(false);

    }
  }

  // Cambiar la cantidad de un servicio

  function cambiarCantidad(nombre, cantidad) {

    setCantidades((anteriores) => ({
      ...anteriores,
      [nombre]: Number(cantidad)
    }));

    setMensajeServicios("");
  }

  // Guardar los servicios adicionales en el backend

  async function agregarServicios() {

    if (!reserva || !claveVerificada) {
      return;
    }

    setMensajeServicios("");
    setErrorServicios(false);

    const items = SERVICIOS
      .filter(s => Number(cantidades[s.nombre]) > 0)
      .map(s => ({
        nombre: s.nombre,
        cantidad: Number(cantidades[s.nombre])
      }));

    if (items.length === 0) {

      setMensajeServicios(
        "Selecciona al menos un servicio."
      );

      setErrorServicios(true);
      return;
    }

    setCargando(true);

    try {

      const actualizada = await api(
        "/reservas/servicios",
        "POST",
        {
          codigo: reserva.codigo,
          clave: claveVerificada,
          servicios: items
        }
      );

      setReserva(actualizada);

      setMensajeServicios(
        "Servicios guardados. Total: " +
        moneda(actualizada.totalServicios)
      );

      setErrorServicios(false);

    } catch (e) {

      setMensajeServicios(
        e.message || "No se pudieron guardar los servicios."
      );

      setErrorServicios(true);

    } finally {

      setCargando(false);

    }
  }

  return (

    <>

      <main className="container my-5">

        <h1>Servicios adicionales</h1>

        <p>
          Ingresa el código y la clave privada de tu reserva
          para agregar servicios adicionales a tu estadía.
        </p>

        <section className="mt-4">

          <form onSubmit={buscarReserva}>

            <div className="row g-3 align-items-end">

              <div className="col-md-5">

                <label
                  htmlFor="codigoReserva"
                  className="form-label"
                >
                  Código de reserva
                </label>

                <input
                  type="text"
                  id="codigoReserva"
                  className="form-control"
                  placeholder="Ej: DT-123456"
                  value={codigo}
                  onChange={(e) => {
                    setCodigo(e.target.value);
                    limpiarConsulta();
                  }}
                  disabled={cargando}
                  required
                />

              </div>

              <div className="col-md-4">

                <label
                  htmlFor="claveReserva"
                  className="form-label"
                >
                  Clave privada
                </label>

                <input
                  type="password"
                  id="claveReserva"
                  className="form-control"
                  placeholder="Ingresa tu clave privada"
                  value={clave}
                  onChange={(e) => {
                    setClave(e.target.value);
                    limpiarConsulta();
                  }}
                  disabled={cargando}
                  required
                />

              </div>

              <div className="col-md-3">

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={cargando}
                >

                  <i className="bi bi-search"></i>{" "}

                  {cargando ? "Procesando..." : "Buscar reserva"}

                </button>

              </div>

            </div>

          </form>

          {mensajeBusqueda && (

            <p
              className={
                "mt-3 " +
                (errorBusqueda ? "text-danger" : "text-success")
              }
            >
              {mensajeBusqueda}
            </p>

          )}

        </section>

        {reserva && (

          <section className="mt-5">

            <div className="card shadow-sm">

              <div className="card-body">

                <h2>Reserva {reserva.codigo}</h2>

                <p>
                  <strong>Huésped:</strong>{" "}
                  {reserva.nombre} {reserva.apellido}
                </p>

                <p>
                  <strong>Habitación:</strong>{" "}
                  {reserva.habitacion}
                </p>

                <p>
                  <strong>Estado:</strong>{" "}
                  {reserva.estado}
                </p>

                <h3 className="mt-4">
                  Selecciona tus servicios
                </h3>

                <div className="table-responsive mt-3">

                  <table className="table table-bordered table-striped align-middle">

                    <thead>

                      <tr>
                        <th>Servicio</th>
                        <th>Cantidad</th>
                        <th>Subtotal</th>
                      </tr>

                    </thead>

                    <tbody>

                      {SERVICIOS.map((servicio) => {

                        const cantidad = Number(
                          cantidades[servicio.nombre] || 0
                        );

                        return (

                          <tr key={servicio.nombre}>

                            <td>{servicio.nombre}</td>

                            <td>

                              <select
                                className="form-select qty-select"
                                value={cantidad}
                                disabled={cargando}
                                onChange={(e) =>
                                  cambiarCantidad(
                                    servicio.nombre,
                                    e.target.value
                                  )
                                }
                              >

                                {[0, 1, 2, 3, 4].map((numero) => (

                                  <option
                                    key={numero}
                                    value={numero}
                                  >
                                    {numero}
                                  </option>

                                ))}

                              </select>

                            </td>

                            <td className="subtotal">

                              {moneda(
                                cantidad * servicio.precio
                              )}

                            </td>

                          </tr>

                        );

                      })}

                    </tbody>

                    <tfoot>

                      <tr>

                        <td
                          colSpan="2"
                          className="text-end fw-bold"
                        >
                          Total servicios:
                        </td>

                        <td className="fw-bold">
                          {moneda(totalServicios)}
                        </td>

                      </tr>

                    </tfoot>

                  </table>

                </div>

                <div className="text-end">

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={agregarServicios}
                    disabled={cargando}
                  >

                    {cargando
                      ? "Guardando..."
                      : "Agregar servicios"}

                  </button>

                </div>

                {mensajeServicios && (

                  <p
                    className={
                      "mt-3 " +
                      (errorServicios
                        ? "text-danger"
                        : "text-success")
                    }
                  >
                    {mensajeServicios}
                  </p>

                )}

              </div>

            </div>

          </section>

        )}

      </main>

      <footer className="text-center">

        <p>
          © 2026 Hotel Descanso Total · Viña del Mar, Chile
        </p>

      </footer>

    </>

  );
}
