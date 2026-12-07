package cl.duoc.descanso.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Servicio {

    @Id
    public String nombre;

    public String codigo;
    public long precio;
}