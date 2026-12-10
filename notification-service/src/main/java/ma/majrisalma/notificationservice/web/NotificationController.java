package ma.majrisalma.notificationservice.web;

import lombok.RequiredArgsConstructor;
import ma.majrisalma.notificationservice.entities.Notification;
import ma.majrisalma.notificationservice.services.NotificationService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    private Long extractCustomerId(Jwt jwt) {
        Object claim = jwt.getClaim("customerId");
        if (claim instanceof Number num) {
            return num.longValue();
        }
        if (claim instanceof String str) {
            return Long.parseLong(str);
        }
        String username = jwt.getClaimAsString("preferred_username");
        if ("client1".equalsIgnoreCase(username)) return 1L;
        if ("client2".equalsIgnoreCase(username)) return 2L;
        throw new IllegalStateException("Impossible de déterminer customerId depuis le JWT");
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CLIENT')")
    public List<Notification> getMyNotifications(@AuthenticationPrincipal Jwt jwt) {
        return notificationService.getCustomerNotifications(extractCustomerId(jwt));
    }

    @PutMapping("/{id}/read")
    @PreAuthorize("hasRole('CLIENT')")
    public Notification markAsRead(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return notificationService.markAsRead(id, extractCustomerId(jwt));
    }
}