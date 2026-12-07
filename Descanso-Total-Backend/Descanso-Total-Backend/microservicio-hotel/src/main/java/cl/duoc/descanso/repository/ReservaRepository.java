package cl.duoc.descanso.repository;

import cl.duoc.descanso.model.Reserva;

import jakarta.persistence.LockModeType;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReservaRepository
        extends JpaRepository<Reserva, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Reserva r where r.codigo = :codigo")
    Optional<Reserva> bloquear(
            @Param("codigo") String codigo
    );

    boolean existsByCuarto_Codigo(String codigo);

    boolean existsByCuarto_CodigoAndEstadoInAndHuespedesGreaterThan(
            String codigo,
            Collection<String> estados,
            int huespedes
    );

    List<Reserva> findByPropietarioOrderByEntradaDesc(
            String propietario
    );
}