package cl.duoc.descanso;
import org.junit.jupiter.api.Test;import static org.junit.jupiter.api.Assertions.*;import cl.duoc.descanso.service.HotelService;import java.time.LocalDate;
class HotelServiceTest { @Test void cruces(){var a=LocalDate.of(2027,1,1);assertTrue(HotelService.cruza(a,a.plusDays(3),a.plusDays(1),a.plusDays(4)));assertFalse(HotelService.cruza(a,a.plusDays(3),a.plusDays(3),a.plusDays(4)));} }
