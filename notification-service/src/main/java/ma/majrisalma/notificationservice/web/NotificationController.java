package ma.majrisalma.notificationservice.web;

import lombok.RequiredArgsConstructor;
import ma.majrisalma.notificationservice.entities.Notification;
import ma.majrisalma.notificationservice.services.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/my")
    public ResponseEntity<?> getMyNotifications(@AuthenticationPrincipal Jwt jwt) {
        try {
            // Extraire customerId du JWT (claim personnalisé)
            Long customerId = jwt.getClaim("customerId");

            if (customerId == null) {
                // Fallback : essayer preferred_username ou sub
                String username = jwt.getClaimAsString("preferred_username");
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "customerId claim manquant dans le JWT",
                        "username", username
                ));
            }

            List<Notification> notifications = notificationService.getCustomerNotifications(customerId);
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of(
                    "error", e.getMessage()
            ));
        }
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Notification> markAsRead(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {
        Long customerId = jwt.getClaim("customerId");
        Notification notification = notificationService.markAsRead(id, customerId);
        return ResponseEntity.ok(notification);
    }
}