package cl.duoc.descanso.repository;

import cl.duoc.descanso.model.Costo;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CostoRepository
        extends JpaRepository<Costo, Long> {

    List<Costo> findAllByOrderByFechaDescIdDesc();

    List<Costo> findByFechaBetweenOrderByFechaDescIdDesc(
            LocalDate desde,
            LocalDate hasta);
}