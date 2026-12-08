package cl.duoc.descanso.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;

import java.time.LocalDateTime;

@Entity
public class Novedad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public String habitacion;

    public String responsable;

    @Column(length = 500, nullable = false)
    public String descripcion;

    public LocalDateTime fecha;

    public String estado;
}