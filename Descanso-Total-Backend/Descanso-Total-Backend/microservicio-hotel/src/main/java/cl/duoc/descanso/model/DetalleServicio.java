package cl.duoc.descanso.model;

import jakarta.persistence.Embeddable;

@Embeddable
public class DetalleServicio {

    public String nombre;
    public int cantidad;
    public long precio;
    public long subtotal;
}