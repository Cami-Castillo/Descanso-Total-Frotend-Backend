package cl.duoc.descanso.repository;

import cl.duoc.descanso.model.Pago;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PagoRepository extends JpaRepository<Pago, Long> {

    List<Pago> findByCodigoReservaOrderByIdAsc(String codigoReserva);
}
