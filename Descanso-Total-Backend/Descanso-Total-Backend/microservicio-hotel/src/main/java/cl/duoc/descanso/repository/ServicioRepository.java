package cl.duoc.descanso.repository;
import cl.duoc.descanso.model.Servicio; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param; import java.util.*;
public interface ServicioRepository extends JpaRepository<Servicio,String> {  }
