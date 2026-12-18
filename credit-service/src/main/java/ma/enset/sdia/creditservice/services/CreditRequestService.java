package ma.enset.sdia.creditservice.services;

import lombok.RequiredArgsConstructor;
import ma.enset.sdia.creditservice.dto.CreditDashboardDTO;
import ma.enset.sdia.creditservice.dto.CreditDecisionDTO;
import ma.enset.sdia.creditservice.dto.CreditRequestCreateDTO;
import ma.enset.sdia.creditservice.dto.CreditRequestResponseDTO;
import ma.enset.sdia.creditservice.entities.CreditRequest;
import ma.enset.sdia.creditservice.enums.CreditChannel;
import ma.enset.sdia.creditservice.enums.CreditStatus;
import ma.enset.sdia.creditservice.events.CreditEventDTO;
import ma.enset.sdia.creditservice.events.CreditEventProducer;
import ma.enset.sdia.creditservice.repositories.CreditRequestRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CreditRequestService {

    private final CreditRequestRepository repository;
    private final CreditEventProducer eventProducer;

    @Transactional
    public CreditRequestResponseDTO createRequest(Long customerId, CreditRequestCreateDTO dto) {
        String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String reference = "CRD-2026-" + uniqueSuffix;

        CreditRequest entity = CreditRequest.builder()
                .reference(reference)
                .customerId(customerId)
                .amount(dto.getAmount())
                .durationMonths(dto.getDurationMonths())
                .channel(dto.getChannel() != null ? dto.getChannel() : CreditChannel.ANGULAR)
                .status(CreditStatus.EN_ATTENTE)
                .build();

        CreditRequest saved = repository.save(entity);

        eventProducer.publish(CreditEventDTO.builder()
                .eventType("CREDIT_REQUEST_CREATED")
                .creditRequestId(saved.getId())
                .reference(saved.getReference())
                .customerId(saved.getCustomerId())
                .amount(saved.getAmount())
                .durationMonths(saved.getDurationMonths())
                .channel(saved.getChannel())
                .status(saved.getStatus())
                .decisionReason(saved.getDecisionReason())
                .occurredAt(saved.getCreatedAt())
                .build());

        return toResponseDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<CreditRequestResponseDTO> getMyRequests(Long customerId) {
        return repository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public CreditRequestResponseDTO getByReferenceForCustomer(String reference, Long customerId, boolean isConseiller) {
        CreditRequest request = repository.findByReference(reference)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Demande introuvable"));

        if (!isConseiller && !request.getCustomerId().equals(customerId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès interdit à la demande d'un autre client");
        }

        return toResponseDTO(request);
    }

    @Transactional(readOnly = true)
    public List<CreditRequestResponseDTO> getAllRequests(LocalDateTime start, LocalDateTime end) {
        List<CreditRequest> list = (start != null && end != null)
                ? repository.findByCreatedAtBetweenOrderByCreatedAtDesc(start, end)
                : repository.findAllByOrderByCreatedAtDesc();

        return list.stream().map(this::toResponseDTO).toList();
    }

    @Transactional
    public CreditRequestResponseDTO decide(Long id, CreditDecisionDTO dto) {
        CreditRequest request = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Demande introuvable"));

        return applyDecision(request, dto);
    }

    @Transactional
    public CreditRequestResponseDTO decideByReference(String reference, CreditDecisionDTO dto) {
        CreditRequest request = repository.findByReference(reference)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Demande introuvable"));

        return applyDecision(request, dto);
    }

    private CreditRequestResponseDTO applyDecision(CreditRequest request, CreditDecisionDTO dto) {
        if (dto.getDecision() == CreditStatus.EN_ATTENTE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La décision doit être ACCEPTEE ou REFUSEE");
        }

        if (dto.getDecision() == CreditStatus.REFUSEE && (dto.getReason() == null || dto.getReason().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le motif est obligatoire en cas de refus");
        }

        request.setStatus(dto.getDecision());
        request.setDecisionReason(dto.getReason());
        request.setDecidedAt(LocalDateTime.now());

        CreditRequest saved = repository.save(request);

        eventProducer.publish(CreditEventDTO.builder()
                .eventType("CREDIT_REQUEST_DECIDED")
                .creditRequestId(saved.getId())
                .reference(saved.getReference())
                .customerId(saved.getCustomerId())
                .amount(saved.getAmount())
                .durationMonths(saved.getDurationMonths())
                .channel(saved.getChannel())
                .status(saved.getStatus())
                .decisionReason(saved.getDecisionReason())
                .occurredAt(saved.getDecidedAt())
                .build());

        return toResponseDTO(saved);
    }

    @Transactional(readOnly = true)
    public CreditDashboardDTO getDashboard(LocalDateTime start, LocalDateTime end) {
        List<CreditRequest> items = (start != null && end != null)
                ? repository.findByCreatedAtBetweenOrderByCreatedAtDesc(start, end)
                : repository.findAllByOrderByCreatedAtDesc();

        long total = items.size();
        long pending = items.stream().filter(r -> r.getStatus() == CreditStatus.EN_ATTENTE).count();
        long accepted = items.stream().filter(r -> r.getStatus() == CreditStatus.ACCEPTEE).count();
        long refused = items.stream().filter(r -> r.getStatus() == CreditStatus.REFUSEE).count();

        List<CreditRequest> decidedItems = items.stream()
                .filter(r -> r.getCreatedAt() != null && r.getDecidedAt() != null)
                .toList();

        double avgHours = decidedItems.isEmpty()
                ? 0.0
                : decidedItems.stream()
                .mapToDouble(r -> Duration.between(r.getCreatedAt(), r.getDecidedAt()).toMinutes() / 60.0)
                .average()
                .orElse(0.0);

        double roundedAvgHours = Math.round(avgHours * 100.0) / 100.0;

        return CreditDashboardDTO.builder()
                .totalCount(total)
                .pendingCount(pending)
                .acceptedCount(accepted)
                .refusedCount(refused)
                .averageProcessingHours(roundedAvgHours)
                .build();
    }

    private CreditRequestResponseDTO toResponseDTO(CreditRequest entity) {
        return CreditRequestResponseDTO.builder()
                .id(entity.getId())
                .reference(entity.getReference())
                .customerId(entity.getCustomerId())
                .amount(entity.getAmount())
                .durationMonths(entity.getDurationMonths())
                .channel(entity.getChannel())
                .status(entity.getStatus())
                .decisionReason(entity.getDecisionReason())
                .createdAt(entity.getCreatedAt())
                .decidedAt(entity.getDecidedAt())
                .build();
    }
}
