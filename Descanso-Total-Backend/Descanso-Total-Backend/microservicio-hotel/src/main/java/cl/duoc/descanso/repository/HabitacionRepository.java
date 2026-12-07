package cl.duoc.descanso.repository;

import cl.duoc.descanso.model.Habitacion;

import jakarta.persistence.LockModeType;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HabitacionRepository
        extends JpaRepository<Habitacion, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select h from Habitacion h where h.codigo = :codigo")
    Optional<Habitacion> bloquear(
            @Param("codigo") String codigo
    );
}