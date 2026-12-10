package ma.majrisalma.notificationservice.repositories;

import ma.majrisalma.notificationservice.entities.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    boolean existsByEventId(String eventId);
    List<Notification> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
}