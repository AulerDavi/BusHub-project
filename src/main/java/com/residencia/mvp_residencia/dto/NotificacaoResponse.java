package com.residencia.mvp_residencia.dto;

import com.residencia.mvp_residencia.model.Notificacao;
import java.time.LocalDateTime;

public record NotificacaoResponse(
        Long id,
        String mensagem,
        boolean lida,
        LocalDateTime criadaEm,
        Long rotaFavoritaId,
        String nomeLinha,
        String nomeParada
) {

    public static NotificacaoResponse fromEntity(Notificacao notificacao) {
        return new NotificacaoResponse(
                notificacao.getId(),
                notificacao.getMensagem(),
                notificacao.isLida(),
                notificacao.getCriadaEm(),
                notificacao.getRotaFavorita().getId(),
                notificacao.getRotaFavorita().getLinha().getNome(),
                notificacao.getRotaFavorita().getParada().getNome()
        );
    }
}