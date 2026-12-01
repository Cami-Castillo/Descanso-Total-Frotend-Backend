package cl.duoc.descanso.repository;
import cl.duoc.descanso.model.Habitacion; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param; import java.util.*;
public interface HabitacionRepository extends JpaRepository<Habitacion,String> { @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE) @Query("select h from Habitacion h where h.codigo = :codigo") Optional<Habitacion> bloquear(@Param("codigo") String codigo); }
