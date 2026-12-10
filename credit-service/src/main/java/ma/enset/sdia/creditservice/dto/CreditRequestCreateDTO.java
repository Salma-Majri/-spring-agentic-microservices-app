package ma.enset.sdia.creditservice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import ma.enset.sdia.creditservice.enums.CreditChannel;

import java.math.BigDecimal;

@Data
public class CreditRequestCreateDTO {

    @NotNull(message = "Le montant est obligatoire")
    @DecimalMin(value = "100.00", message = "Le montant minimum est 100")
    private BigDecimal amount;

    @NotNull(message = "La durée en mois est obligatoire")
    @Min(value = 1, message = "La durée minimum est 1 mois")
    @Max(value = 360, message = "La durée maximum est 360 mois")
    private Integer durationMonths;

    private CreditChannel channel;
}