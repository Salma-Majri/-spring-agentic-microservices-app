package ma.majrisalma.ebankservice.web;

import lombok.RequiredArgsConstructor;
import ma.majrisalma.ebankservice.entities.TelegramLink;
import ma.majrisalma.ebankservice.repository.TelegramLinkRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/telegram")
@RequiredArgsConstructor
public class TelegramLinkController {

    private final TelegramLinkRepository telegramLinkRepository;

    @PostMapping("/link")
    public ResponseEntity<TelegramLink> linkTelegram(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody Map<String, Object> body) {

        String chatId = String.valueOf(body.get("chatId"));
        Long customerId = Long.valueOf(String.valueOf(body.get("customerId")));
        String username = body.get("username") != null ? String.valueOf(body.get("username")) : null;
        String token = authHeader.replace("Bearer ", "").trim();

        TelegramLink link = telegramLinkRepository.findByChatId(chatId)
                .orElseGet(() -> TelegramLink.builder().chatId(chatId).build());

        link.setCustomerId(customerId);
        link.setKeycloakUsername(username);
        link.setJwtToken(token);

        return ResponseEntity.ok(telegramLinkRepository.save(link));
    }

    @GetMapping("/status/{chatId}")
    public ResponseEntity<?> status(@PathVariable String chatId) {
        return telegramLinkRepository.findByChatId(chatId)
                .<ResponseEntity<?>>map(link -> ResponseEntity.ok(Map.of(
                        "linked", true,
                        "customerId", link.getCustomerId(),
                        "username", link.getKeycloakUsername() != null ? link.getKeycloakUsername() : ""
                )))
                .orElseGet(() -> ResponseEntity.ok(Map.of("linked", false)));
    }
}