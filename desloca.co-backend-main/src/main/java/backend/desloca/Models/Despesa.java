package backend.desloca.Models;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import backend.desloca.Models.Enums.CategoriaDespesa;
import backend.desloca.Models.Enums.StatusReembolso;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString(exclude = {"usuario", "viagem"})
@EqualsAndHashCode(of = "id")
public class Despesa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String descricao;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private StatusReembolso statusReembolso;

    private String comprovante;

    private String tipoArquivo;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private CategoriaDespesa categoria;

    @Column(nullable = false)
    private LocalDateTime dataDespesa;

    @Column(precision = 19, scale = 2, nullable = false)
    private BigDecimal valor;

    @Column(nullable = false)
    private String moeda;

    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "viagem_id", nullable = false)
    private Viagem viagem;
}

