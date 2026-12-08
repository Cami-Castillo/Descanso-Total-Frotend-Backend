package cl.duoc.descanso.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "costo")
public class Costo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false, length = 50)
    public String categoria;

    @Column(nullable = false, length = 500)
    public String descripcion;

    @Column(nullable = false)
    public long monto;

    @Column(nullable = false)
    public LocalDate fecha;

    @Column(nullable = false)
    public String responsable;
}