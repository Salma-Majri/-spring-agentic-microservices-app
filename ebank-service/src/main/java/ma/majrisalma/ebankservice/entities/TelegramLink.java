package ma.majrisalma.ebankservice.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "telegram_links", uniqueConstraints = {
        @UniqueConstraint(columnNames = "chatId")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TelegramLink {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String chatId;

    @Column(nullable = false)
    private Long customerId;

    private String keycloakUsername;

    @Column(length = 4000)
    private String jwtToken;
}