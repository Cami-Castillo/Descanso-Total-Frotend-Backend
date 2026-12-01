package cl.duoc.descanso.repository;
import cl.duoc.descanso.model.Reserva; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param; import java.util.*;
public interface ReservaRepository extends JpaRepository<Reserva,String> { @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE) @Query("select r from Reserva r where r.codigo = :codigo") Optional<Reserva> bloquear(@Param("codigo") String codigo); }
