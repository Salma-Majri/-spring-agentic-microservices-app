package ma.enset.sdia.creditservice.repositories;
import ma.enset.sdia.creditservice.entities.CreditRequest;
import ma.enset.sdia.creditservice.enums.CreditStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CreditRequestRepository extends JpaRepository<CreditRequest, Long> {

    Optional<CreditRequest> findByReference(String reference);

    List<CreditRequest> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    List<CreditRequest> findAllByOrderByCreatedAtDesc();

    List<CreditRequest> findByCreatedAtBetweenOrderByCreatedAtDesc(LocalDateTime start, LocalDateTime end);

    long countByStatus(CreditStatus status);

    long countByStatusAndCreatedAtBetween(CreditStatus status, LocalDateTime start, LocalDateTime end);
}