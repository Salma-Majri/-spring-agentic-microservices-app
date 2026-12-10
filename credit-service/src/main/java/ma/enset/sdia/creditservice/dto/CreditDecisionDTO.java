package ma.enset.sdia.creditservice.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import ma.enset.sdia.creditservice.enums.CreditStatus;

@Data
public class CreditDecisionDTO {

    @NotNull(message = "La décision est obligatoire")
    private CreditStatus decision;

    @Size(max = 500, message = "Le motif ne doit pas dépasser 500 caractères")
    private String reason;
}
