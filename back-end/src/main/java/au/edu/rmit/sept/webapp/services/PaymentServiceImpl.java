package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Payment;
import au.edu.rmit.sept.webapp.models.enums.PaymentStatus;
import au.edu.rmit.sept.webapp.repositories.PaymentRepository;
import com.stripe.Stripe;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepo;

    @Value("${stripe.secret.key}")
    private String stripeSecretKey;

    public PaymentServiceImpl(PaymentRepository paymentRepo) {
        this.paymentRepo = paymentRepo;
    }

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }

    @Override
    public Payment createPayment(Long accountId, Long eventId, BigDecimal amount) {
        Payment payment = new Payment(
                null,
                accountId,
                eventId,
                amount,
                PaymentStatus.PENDING,
                LocalDateTime.now());
        return paymentRepo.save(payment);
    }

    @Override
    public Payment confirmPayment(Long paymentId) {
        return paymentRepo.updateStatus(paymentId, PaymentStatus.SUCCESS);
    }

    @Override
    public Payment failPayment(Long paymentId) {
        return paymentRepo.updateStatus(paymentId, PaymentStatus.FAILED);
    }

    @Override
    public List<Payment> getPaymentsForAccount(Long accountId) {
        return paymentRepo.findByAccountId(accountId);
    }

    @Override
    public List<Payment> getPaymentsForEvent(Long eventId) {
        return paymentRepo.findByEventId(eventId);
    }

    // Stripe Checkout session
    @Override
    public Session createCheckoutSession(String title, double price, Long eventId, Long paymentId) throws Exception {
        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setSuccessUrl("http://localhost:3000/payment-success?paymentId=" + paymentId)
                .setCancelUrl("http://localhost:3000/eventdetails/" + eventId + "?payment=cancelled")
                .addLineItem(
                        SessionCreateParams.LineItem.builder()
                                .setQuantity(1L)
                                .setPriceData(
                                        SessionCreateParams.LineItem.PriceData.builder()
                                                .setCurrency("aud")
                                                .setUnitAmount((long) (price * 100)) // cents
                                                .setProductData(
                                                        SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                                .setName(title)
                                                                .build())
                                                .build())
                                .build())
                .putMetadata("paymentId", paymentId.toString())
                .build();

        return Session.create(params);
    }
}
