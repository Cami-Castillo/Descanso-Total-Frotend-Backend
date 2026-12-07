package cl.duoc.descanso.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Servicio {

    @Id
    public String nombre;

    @Column(nullable = false, unique = true)
    public String codigo;

    public long precio;
}