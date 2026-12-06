package cl.duoc.descanso.repository;

import cl.duoc.descanso.model.Usuario;

import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface UsuarioRepository extends JpaRepository<Usuario, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Usuario> findByRefreshHash(String hash);
}