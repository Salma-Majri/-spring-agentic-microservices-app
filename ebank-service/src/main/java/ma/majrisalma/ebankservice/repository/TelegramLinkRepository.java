package ma.majrisalma.ebankservice.repository;

import ma.majrisalma.ebankservice.entities.TelegramLink;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TelegramLinkRepository extends JpaRepository<TelegramLink, Long> {
    Optional<TelegramLink> findByChatId(String chatId);
    void deleteByChatId(String chatId);
}