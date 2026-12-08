package com.residencia.mvp_residencia.service;

import com.residencia.mvp_residencia.dto.NotificacaoResponse;
import com.residencia.mvp_residencia.model.Notificacao;
import com.residencia.mvp_residencia.model.RotaFavorita;
import com.residencia.mvp_residencia.model.Usuario;
import com.residencia.mvp_residencia.repository.NotificacaoRepository;
import com.residencia.mvp_residencia.repository.UsuarioRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NotificacaoService {

    private final NotificacaoRepository notificacaoRepository;
    private final UsuarioRepository usuarioRepository;

    public NotificacaoService(
            NotificacaoRepository notificacaoRepository,
            UsuarioRepository usuarioRepository) {
        this.notificacaoRepository = notificacaoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public List<NotificacaoResponse> listarNaoLidas(String emailUsuario) {
        Usuario usuario = buscarUsuarioPorEmail(emailUsuario);
        return notificacaoRepository.findByUsuarioIdAndLida(usuario.getId(), false)
                .stream()
                .map(NotificacaoResponse::fromEntity)
                .toList();
    }

    @Transactional
    public void marcarComoLida(String emailUsuario, Long notificacaoId) {
        Usuario usuario = buscarUsuarioPorEmail(emailUsuario);

        Notificacao notificacao = notificacaoRepository.findById(notificacaoId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Notificação não encontrada"));

        if (!notificacao.getUsuario().getId().equals(usuario.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Notificação não encontrada");
        }

        notificacao.setLida(true);
    }

    @Transactional
    public Notificacao criar(Usuario usuario, RotaFavorita rotaFavorita, String mensagem) {
        Notificacao notificacao = new Notificacao();
        notificacao.setUsuario(usuario);
        notificacao.setRotaFavorita(rotaFavorita);
        notificacao.setMensagem(mensagem);

        return notificacaoRepository.save(notificacao);
    }

    private Usuario buscarUsuarioPorEmail(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Usuário não encontrado"));
    }
}