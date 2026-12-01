
package cl.duoc.descanso.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
public class Reserva {

    @Id
    public String codigo;

    @JsonIgnore
    public String propietario;

    // Clave privada de acceso almacenada como hash
    @JsonIgnore
    @Column(length = 60)
    public String claveAcceso;

    // Datos del huésped
    public String nombre;
    public String apellido;
    public String email;
    public String telefono;
    public String rut;

    // Datos de la estadía
    public LocalDate entrada;
    public LocalDate salida;
    public int huespedes;
    public String habitacion;

    @ManyToOne(optional = false)
    @JsonIgnore
    public Habitacion cuarto;

    // Valores de la reserva
    public long precio;
    public long noches;
    public long totalServicios;
    public long total;

    // Estado de la reserva
    public String estado;

    // Servicios adicionales
    @ElementCollection(fetch = FetchType.EAGER)
    public List<DetalleServicio> servicios = new ArrayList<>();
}
