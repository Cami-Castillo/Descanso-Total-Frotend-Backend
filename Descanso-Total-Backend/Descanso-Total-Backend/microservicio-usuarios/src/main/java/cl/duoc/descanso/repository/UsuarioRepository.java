package cl.duoc.descanso.repository;
import cl.duoc.descanso.model.Usuario; import org.springframework.data.jpa.repository.*; import java.util.Optional; import jakarta.persistence.LockModeType;
public interface UsuarioRepository extends JpaRepository<Usuario,String>{ @Lock(LockModeType.PESSIMISTIC_WRITE) Optional<Usuario> findByRefreshHash(String hash); }
