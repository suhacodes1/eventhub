package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Payment;
import com.stripe.model.checkout.Session;

import java.math.BigDecimal;
import java.util.List;

public interface PaymentService {
    Payment createPayment(Long accountId, Long eventId, BigDecimal amount);

    Payment confirmPayment(Long paymentId);

    Payment failPayment(Long paymentId);

    List<Payment> getPaymentsForAccount(Long accountId);

    List<Payment> getPaymentsForEvent(Long eventId);

    // Stripe Checkout
    Session createCheckoutSession(String title, double price, Long eventId, Long paymentId) throws Exception;
}
