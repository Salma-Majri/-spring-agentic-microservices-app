package ma.majrisalma.notificationservice.kafka;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.majrisalma.notificationservice.events.CreditEventDTO;
import ma.majrisalma.notificationservice.services.NotificationService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
@Slf4j
public class CreditEventConsumer {

    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "credit-events", groupId = "notification-group")
    public void consume(String payload) {
        try {
            JsonNode node = objectMapper.readTree(payload);
            CreditEventDTO event = new CreditEventDTO();

            String eventType = node.hasNonNull("eventType")
                    ? node.get("eventType").asText()
                    : (node.hasNonNull("decision") ? "CREDIT_REQUEST_DECIDED" : "CREDIT_REQUEST_CREATED");
            event.setEventType(eventType);

            String reference = node.hasNonNull("reference")
                    ? node.get("reference").asText()
                    : (node.hasNonNull("creditReference") ? node.get("creditReference").asText() : "");
            event.setReference(reference);

            String status = node.hasNonNull("status")
                    ? node.get("status").asText()
                    : (node.hasNonNull("decision") ? node.get("decision").asText() : "");
            event.setStatus(status);

            String eventId = node.hasNonNull("eventId")
                    ? node.get("eventId").asText()
                    : (reference + "_" + status + "_" + node.path("creditRequestId").asText(""));
            event.setEventId(eventId);

            if (node.hasNonNull("customerId")) {
                event.setCustomerId(node.get("customerId").asLong());
            }
            if (node.hasNonNull("amount")) {
                event.setAmount(node.get("amount").decimalValue());
            }
            if (node.hasNonNull("decisionReason")) {
                event.setDecisionReason(node.get("decisionReason").asText());
            }

            log.info("Received Kafka payload -> type={}, ref={}, status={}, eventId={}",
                    event.getEventType(), event.getReference(), event.getStatus(), event.getEventId());
            notificationService.handleCreditDecisionEvent(event);
        } catch (Exception e) {
            log.error("Failed to parse Kafka message: {}", payload, e);
        }
    }
}