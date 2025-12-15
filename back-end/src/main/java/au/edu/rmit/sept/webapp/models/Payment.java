package au.edu.rmit.sept.webapp.models;

import au.edu.rmit.sept.webapp.models.enums.PaymentStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record Payment(
        Long id,
        Long accountID,
        Long eventID,
        BigDecimal amount,
        PaymentStatus status,
        LocalDateTime createdTime) {
}
