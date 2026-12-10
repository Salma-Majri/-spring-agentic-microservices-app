package ma.majrisalma.notificationservice.services;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.majrisalma.notificationservice.entities.Notification;
import ma.majrisalma.notificationservice.events.CreditEventDTO;
import ma.majrisalma.notificationservice.repositories.NotificationRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository repository;

    @Transactional
    public void handleCreditDecisionEvent(CreditEventDTO event) {
        if (!"CREDIT_REQUEST_DECIDED".equals(event.getEventType())) {
            return;
        }

        String dedupKey = event.getEventId() != null
                ? event.getEventId()
                : event.getReference() + "_" + event.getStatus();

        if (repository.existsByEventId(dedupKey)) {
            log.info("Duplicate event ignored (idempotency): eventId={}", dedupKey);
            return;
        }

        String msg = "ACCEPTEE".equals(event.getStatus())
                ? String.format("Votre demande de crédit %s (%.2f MAD) a été ACCEPTÉE.", event.getReference(), event.getAmount())
                : String.format("Votre demande de crédit %s a été REFUSÉE. Motif : %s", event.getReference(), event.getDecisionReason());

        Notification notification = Notification.builder()
                .eventId(dedupKey)
                .customerId(event.getCustomerId())
                .creditReference(event.getReference())
                .status(event.getStatus())
                .message(msg)
                .readFlag(false)
                .createdAt(LocalDateTime.now())
                .build();

        try {
            repository.save(notification);
            log.info("Notification saved for customerId={}, reference={}", event.getCustomerId(), event.getReference());
        } catch (DataIntegrityViolationException ex) {
            log.info("Concurrent duplicate event ignored: eventId={}", dedupKey);
        }
    }

    public List<Notification> getCustomerNotifications(Long customerId) {
        return repository.findByCustomerIdOrderByCreatedAtDesc(customerId);
    }

    @Transactional
    public Notification markAsRead(Long id, Long customerId) {
        Notification notif = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification introuvable"));
        if (!notif.getCustomerId().equals(customerId)) {
            throw new SecurityException("Accès refusé à cette notification");
        }
        notif.setReadFlag(true);
        return repository.save(notif);
    }
}