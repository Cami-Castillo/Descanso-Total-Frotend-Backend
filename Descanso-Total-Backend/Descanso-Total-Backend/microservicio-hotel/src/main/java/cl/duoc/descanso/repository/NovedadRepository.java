package cl.duoc.descanso.repository;

import cl.duoc.descanso.model.Novedad;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface NovedadRepository
        extends JpaRepository<Novedad, Long> {

    List<Novedad> findAllByOrderByFechaDesc();

    List<Novedad> findByResponsableOrderByFechaDesc(
            String responsable
    );
}