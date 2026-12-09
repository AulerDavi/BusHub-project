package com.residencia.mvp_residencia.simulador;

import com.residencia.mvp_residencia.model.StatusVeiculo;
import com.residencia.mvp_residencia.model.Veiculos;
import com.residencia.mvp_residencia.model.RotaFavorita;
import com.residencia.mvp_residencia.repository.RotaFavoritaRepository;
import com.residencia.mvp_residencia.service.NotificacaoService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class SimuladorVeiculoService {

    private static final Logger log = LoggerFactory.getLogger(SimuladorVeiculoService.class);
    private final List<Veiculos> frota = new CopyOnWriteArrayList<>();
    private final RotaFavoritaRepository rotaFavoritaRepository;
    private final NotificacaoService notificacaoService;

    public SimuladorVeiculoService(
            RotaFavoritaRepository rotaFavoritaRepository,
            NotificacaoService notificacaoService) {
        this.rotaFavoritaRepository = rotaFavoritaRepository;
        this.notificacaoService = notificacaoService;
        frota.add(new Veiculos("1", "Onibus 101", StatusVeiculo.SAIU_DO_PONTO));
        frota.add(new Veiculos("2", "VLT Azul", StatusVeiculo.A_CAMINHO));
    }

    @Scheduled(fixedRate = 5000) // Roda a cada 5 segundos
    public void simular() {
        for (Veiculos v : frota) {
            StatusVeiculo antigo = v.getStatus();
            v.setStatus(antigo.proximo());
            log.info("Veiculo {}: [{}] -> [{}]", v.getNome(), antigo.getDescricao(), v.getStatus().getDescricao());
            notificarFavoritos(v);
        }
    }

    public Optional<Veiculos> buscarPorId(String id) {
        return frota.stream()
                .filter(v -> v.getId().equals(id))
                .findFirst();
    }

    private void notificarFavoritos(Veiculos veiculo) {
        if (veiculo.getStatus() != StatusVeiculo.CHEGANDO) {
            return;
        }

        Long linhaId;
        try {
            linhaId = Long.valueOf(veiculo.getId());
        } catch (NumberFormatException exception) {
            log.warn("Não foi possível relacionar o veículo {} com uma linha", veiculo.getId());
            return;
        }

        for (RotaFavorita favorita : rotaFavoritaRepository.findByLinhaId(linhaId)) {
            String mensagem = "O veículo " + veiculo.getNome()
                    + " da linha " + favorita.getLinha().getNome() + " está chegando.";
            notificacaoService.criar(favorita.getUsuario(), favorita, mensagem);
        }
    }
}
