package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.models.Payment;
import au.edu.rmit.sept.webapp.models.RSVP;
import au.edu.rmit.sept.webapp.models.enums.RSVPStatus;
import au.edu.rmit.sept.webapp.services.JWTService;
import au.edu.rmit.sept.webapp.services.PaymentService;
import au.edu.rmit.sept.webapp.services.RSVPService;

import com.stripe.model.checkout.Session;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.sql.DataSource;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final DataSource source;
    private final JWTService jwtService;
    private final RSVPService rsvpService;
    private final PaymentService paymentService;

    public PaymentController(DataSource source, JWTService jwtService,
            RSVPService rsvpService, PaymentService paymentService) {
        this.source = source;
        this.jwtService = jwtService;
        this.rsvpService = rsvpService;
        this.paymentService = paymentService;
    }

    /** Step 1: Create Stripe Checkout session */
    @PostMapping("/session/{eventId}")
    public ResponseEntity<?> createPaymentSession(
            @PathVariable Long eventId,
            @CookieValue(value = "token", required = false) String token) {

        if (token == null || !jwtService.validateToken(token)) {
            return ResponseEntity.status(401).body("Not logged in");
        }

        try (Connection conn = source.getConnection()) {
            PreparedStatement stmt = conn.prepareStatement("SELECT Title, Price FROM Events WHERE ID = ?");
            stmt.setLong(1, eventId);
            ResultSet rs = stmt.executeQuery();

            if (!rs.next()) {
                return ResponseEntity.status(404).body("Event not found");
            }

            String title = rs.getString("Title");
            double price = rs.getDouble("Price");

            if (price <= 0.0) {
                return ResponseEntity.badRequest().body("This event is free, RSVP directly.");
            }

            String email = jwtService.getEmailFromToken(token);
            Integer accountId = findAccountId(conn, email);
            if (accountId == null) {
                return ResponseEntity.status(404).body("Account not found");
            }

            // Save payment record in DB
            Payment payment = paymentService.createPayment(
                    accountId.longValue(),
                    eventId,
                    BigDecimal.valueOf(price));

            // Create Stripe Checkout Session
            Session session = paymentService.createCheckoutSession(title, price, eventId, payment.id());

            return ResponseEntity.ok(Map.of("url", session.getUrl()));

        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    /** Step 2: Confirm payment manually */
    @PostMapping("/confirm/{paymentId}")
    public ResponseEntity<?> confirmPayment(
            @PathVariable Long paymentId,
            @CookieValue(value = "token", required = false) String token) {

        if (token == null || !jwtService.validateToken(token)) {
            return ResponseEntity.status(401).body("Not logged in");
        }

        try {
            // Mark payment as successful
            Payment payment = paymentService.confirmPayment(paymentId);

            // Create RSVP for the event
            RSVP rsvp = rsvpService.createOrUpdate(
                    payment.eventID(),
                    payment.accountID(),
                    RSVPStatus.GOING,
                    UUID.randomUUID().toString());

            return ResponseEntity.ok(Map.of(
                    "paymentId", payment.id(),
                    "eventId", payment.eventID(),
                    "status", rsvp.getStatus().name(),
                    "qrCodeToken", rsvp.getQrCodeToken()));

        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    /** Helper to find account ID from email */
    private Integer findAccountId(Connection conn, String email) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement("SELECT ID FROM Accounts WHERE Email = ?")) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getInt("ID") : null;
            }
        }
    }
}
