package ma.majrisalma.notificationservice.events;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class CreditEventDTO {
    private String eventId;
    private String eventType;
    private Long creditRequestId;
    private String reference;
    private Long customerId;
    private BigDecimal amount;
    private Integer durationMonths;
    private String channel;
    private String status;
    private String decisionReason;
    private LocalDateTime occurredAt;
}