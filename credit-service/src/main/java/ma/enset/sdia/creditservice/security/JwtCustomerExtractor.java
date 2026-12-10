package ma.enset.sdia.creditservice.security;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

@Component
public class JwtCustomerExtractor {

    public Long extractCustomerId(Jwt jwt) {
        if (jwt == null) {
            throw new IllegalStateException("JWT token is missing");
        }

        Object rawCustomerId = jwt.getClaims().get("customerId");
        if (rawCustomerId == null) {
            throw new IllegalStateException("Missing 'customerId' claim in JWT token");
        }

        if (rawCustomerId instanceof Number number) {
            return number.longValue();
        }

        try {
            return Long.parseLong(rawCustomerId.toString().trim());
        } catch (NumberFormatException ex) {
            throw new IllegalStateException("Invalid 'customerId' claim value: " + rawCustomerId, ex);
        }
    }
}