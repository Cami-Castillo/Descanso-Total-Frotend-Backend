package cl.duoc.descanso.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.time.Instant;

@Entity
public class Usuario {

    @Id
    public String email;

    public String nombre;

    @Column(length = 100)
    public String apellido;

    @Column(length = 12)
    public String rut;

    @Column(length = 9)
    public String telefono;

    public String rol;

    public String passwordHash;
    public String refreshHash;
    public Instant refreshExpira;
}