package cl.duoc.descanso.model;
import jakarta.persistence.*;
@Entity public class Usuario { @Id public String email; public String nombre; public String rol; public String passwordHash; public String refreshHash; public java.time.Instant refreshExpira; }
