package ma.enset.sdia.creditservice.events;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class CreditEventProducer {

    public static final String CREDIT_EVENTS_TOPIC = "credit-events";

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public void publish(CreditEventDTO event) {
        try {
            String payload = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(CREDIT_EVENTS_TOPIC, event.getReference(), payload);
            log.info("Published Kafka event [{}] for reference={}", event.getEventType(), event.getReference());
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Failed to serialize CreditEventDTO", ex);
        }
    }
}