package com.residencia.mvp_residencia.controller;

import com.residencia.mvp_residencia.dto.NotificacaoResponse;
import com.residencia.mvp_residencia.service.NotificacaoService;
import java.security.Principal;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/notificacoes")
public class NotificacaoController {

    private final NotificacaoService notificacaoService;

    public NotificacaoController(NotificacaoService notificacaoService) {
        this.notificacaoService = notificacaoService;
    }

    @GetMapping("/nao-lidas")
    public List<NotificacaoResponse> listarNaoLidas(Principal principal) {
        return notificacaoService.listarNaoLidas(principal.getName());
    }

    @PatchMapping("/{id}/lida")
    public ResponseEntity<Void> marcarComoLida(Principal principal, @PathVariable Long id) {
        notificacaoService.marcarComoLida(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}