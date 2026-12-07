package cl.duoc.descanso.model;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
public class Reserva {

    @Id
    public String codigo;

    @JsonIgnore
    public String propietario;

    @JsonIgnore
    @Column(length = 60)
    public String claveAcceso;

    public String nombre;
    public String apellido;
    public String email;
    public String telefono;
    public String rut;

    public LocalDate entrada;
    public LocalDate salida;
    public int huespedes;
    public String habitacion;

    @ManyToOne(optional = false)
    @JsonIgnore
    public Habitacion cuarto;

    public long precio;
    public long noches;
    public long totalServicios;
    public long total;

    public String estado;

    @ElementCollection(fetch = FetchType.EAGER)
    public List<DetalleServicio> servicios = new ArrayList<>();
}