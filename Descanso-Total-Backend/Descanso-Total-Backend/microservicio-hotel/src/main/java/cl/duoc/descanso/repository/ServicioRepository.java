package cl.duoc.descanso.repository;

import cl.duoc.descanso.model.Servicio;

import jakarta.persistence.LockModeType;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ServicioRepository
        extends JpaRepository<Servicio, String> {

    Optional<Servicio> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    boolean existsByNombreIgnoreCase(String nombre);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Servicio s where s.codigo = :codigo")
    Optional<Servicio> bloquear(
            @Param("codigo") String codigo
    );
}