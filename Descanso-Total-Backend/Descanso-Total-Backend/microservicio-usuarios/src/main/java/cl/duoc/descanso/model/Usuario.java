package cl.duoc.descanso.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.time.Instant;

@Entity
public class Usuario {

    
    @Id
    public String email;

    public String nombre;
    public String rol;

 
    public String passwordHash;
    public String refreshHash;
    public Instant refreshExpira;
}