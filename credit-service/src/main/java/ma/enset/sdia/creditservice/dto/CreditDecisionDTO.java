package ma.enset.sdia.creditservice.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import ma.enset.sdia.creditservice.enums.CreditStatus;

@Data
public class CreditDecisionDTO {

    @NotNull(message = "La décision est obligatoire")
    @JsonAlias({"decision", "status"})
    private CreditStatus decision;

    @Size(max = 500, message = "Le motif ne doit pas dépasser 500 caractères")
    @JsonAlias({"reason", "motif", "decisionReason"})
    private String reason;
}
