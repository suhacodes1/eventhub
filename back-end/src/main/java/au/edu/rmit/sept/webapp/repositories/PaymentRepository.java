package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Payment;
import au.edu.rmit.sept.webapp.models.enums.PaymentStatus;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository {
    Payment save(Payment payment);

    Optional<Payment> findById(Long id);

    List<Payment> findByAccountId(Long accountId);

    List<Payment> findByEventId(Long eventId);

    Payment updateStatus(Long id, PaymentStatus status);
}
