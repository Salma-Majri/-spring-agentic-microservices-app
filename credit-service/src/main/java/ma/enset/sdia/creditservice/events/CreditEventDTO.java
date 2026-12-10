package ma.enset.sdia.creditservice.events;

import lombok.Builder;
import lombok.Data;
import ma.enset.sdia.creditservice.enums.CreditChannel;
import ma.enset.sdia.creditservice.enums.CreditStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class CreditEventDTO {
    private String eventType;
    private Long creditRequestId;
    private String reference;
    private Long customerId;
    private BigDecimal amount;
    private Integer durationMonths;
    private CreditChannel channel;
    private CreditStatus status;
    private String decisionReason;
    private LocalDateTime occurredAt;
}
