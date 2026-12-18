package ma.enset.sdia.creditservice.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.enset.sdia.creditservice.dto.*;
import ma.enset.sdia.creditservice.security.JwtCustomerExtractor;
import ma.enset.sdia.creditservice.services.CreditRequestService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/credits")
@RequiredArgsConstructor
public class CreditRequestController {

    private final CreditRequestService service;
    private final JwtCustomerExtractor jwtCustomerExtractor;

    @PostMapping
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<CreditRequestResponseDTO> createCreditRequest(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreditRequestCreateDTO dto) {
        Long customerId = jwtCustomerExtractor.extractCustomerId(jwt);
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createRequest(customerId, dto));
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('CLIENT', 'CONSEILLER')")
    public List<CreditRequestResponseDTO> getMyCreditRequests(@AuthenticationPrincipal Jwt jwt) {
        Long customerId = jwtCustomerExtractor.extractCustomerId(jwt);
        return service.getMyRequests(customerId);
    }

    @GetMapping("/{reference}")
    @PreAuthorize("hasAnyRole('CLIENT', 'CONSEILLER')")
    public CreditRequestResponseDTO getByReference(
            @PathVariable String reference,
            @AuthenticationPrincipal Jwt jwt,
            Authentication authentication) {
        Long customerId = jwtCustomerExtractor.extractCustomerId(jwt);
        boolean isConseiller = authentication != null && authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(auth -> auth.equals("ROLE_CONSEILLER"));

        return service.getByReferenceForCustomer(reference, customerId, isConseiller);
    }

    @GetMapping
    @PreAuthorize("hasRole('CONSEILLER')")
    public List<CreditRequestResponseDTO> getAllCreditRequests(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
        return service.getAllRequests(start, end);
    }

    @PutMapping("/{reference}/decision")
    @PreAuthorize("hasRole('CONSEILLER')")
    public CreditRequestResponseDTO decideCreditRequest(
            @PathVariable String reference,
            @Valid @RequestBody CreditDecisionDTO dto) {
        return service.decideByReference(reference, dto);
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('CONSEILLER')")
    public CreditDashboardDTO getDashboard(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
        return service.getDashboard(start, end);
    }
}
