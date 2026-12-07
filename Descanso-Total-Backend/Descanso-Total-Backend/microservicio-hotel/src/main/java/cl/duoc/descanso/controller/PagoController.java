package cl.duoc.descanso.controller;

import cl.duoc.descanso.model.Pago;
import cl.duoc.descanso.service.HotelService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reservas/{codigo}/pagos")
@SecurityRequirement(name = "bearerAuth")
public class PagoController {

    private final HotelService service;

    public PagoController(HotelService service) {
        this.service = service;
    }

    @GetMapping
    public HotelService.EstadoPago consultar(
            @PathVariable String codigo,
            Authentication authentication) {
        return service.consultarPagos(codigo, authentication);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Pago pagar(
            @PathVariable String codigo,
            Authentication authentication) {
        return service.pagar(codigo, authentication);
    }
}
