package cl.duoc.descanso.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Habitacion {

    @Id
    public String codigo;

    public String clave;
    public String nombre;
    public int capacidad;
    public long precio;
    public String estado;
    public String persona = "";
    public String limpieza = "Completada";
}