package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.models.Payment;
import au.edu.rmit.sept.webapp.models.enums.PaymentStatus;
import au.edu.rmit.sept.webapp.repositories.PaymentRepositoryImpl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;

import javax.sql.DataSource;
import java.math.BigDecimal;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
// test for payment repo impl
class PaymentRepositoryTests {

    @Autowired
    private DataSource dataSource;

    private PaymentRepositoryImpl repo;
    private Long accountId;
    private Long eventId;

    // reset database before tests
    @BeforeEach
    void setup() throws SQLException {
        repo = new PaymentRepositoryImpl(dataSource);

        try (Connection conn = dataSource.getConnection()) {
            // delete in reverse order
            conn.prepareStatement("DELETE FROM UserInterests").executeUpdate();
            conn.prepareStatement("DELETE FROM EventTags").executeUpdate();
            conn.prepareStatement("DELETE FROM RSVPs").executeUpdate();
            conn.prepareStatement("DELETE FROM Payments").executeUpdate();
            conn.prepareStatement("DELETE FROM Events").executeUpdate();
            conn.prepareStatement("DELETE FROM Accounts").executeUpdate();

            // insert test account
            try (PreparedStatement stmt = conn.prepareStatement(
                    "INSERT INTO Accounts (Name, Email, PasswordHash, Role, Active) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS)) {
                stmt.setString(1, "Test User");
                stmt.setString(2, "test@example.com");
                stmt.setString(3, "hash");
                stmt.setString(4, "STUDENT");
                stmt.setBoolean(5, true);
                stmt.executeUpdate();
                ResultSet rs = stmt.getGeneratedKeys();
                rs.next();
                accountId = rs.getLong(1);
            }

            // insert test event
            try (PreparedStatement stmt = conn.prepareStatement(
                    "INSERT INTO Events (CreatedBy, Title, CreatedTime) VALUES (?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS)) {
                stmt.setLong(1, accountId);
                stmt.setString(2, "Test Event");
                stmt.setTimestamp(3, Timestamp.valueOf(LocalDateTime.now()));
                stmt.executeUpdate();
                ResultSet rs = stmt.getGeneratedKeys();
                rs.next();
                eventId = rs.getLong(1);
            }
        }
    }

    // test case 1: save + find payment
    @Test
    void saveAndFindById_shouldReturnSavedPayment() {
        Payment payment = new Payment(
                null,
                accountId,
                eventId,
                new BigDecimal("20.00"),
                PaymentStatus.PENDING,
                LocalDateTime.now());

        Payment saved = repo.save(payment);
        Optional<Payment> found = repo.findById(saved.id());

        assertThat(found).isPresent();
        assertThat(found.get().amount()).isEqualByComparingTo("20.00");
        assertThat(found.get().status()).isEqualTo(PaymentStatus.PENDING);
    }

    // test case 2: payments by account
    @Test
    void findByAccountId_shouldReturnAllPaymentsForAccount() {
        repo.save(new Payment(null, accountId, eventId, new BigDecimal("15.00"), PaymentStatus.SUCCESS,
                LocalDateTime.now()));
        repo.save(new Payment(null, accountId, eventId, new BigDecimal("25.00"), PaymentStatus.PENDING,
                LocalDateTime.now()));

        List<Payment> payments = repo.findByAccountId(accountId);

        assertThat(payments).hasSizeGreaterThanOrEqualTo(2);
        assertThat(payments).extracting("amount").contains(new BigDecimal("15.00"), new BigDecimal("25.00"));
    }

    // test case 3: update payment status
    @Test
    void updateStatus_shouldChangePaymentStatus() {
        Payment payment = repo.save(new Payment(
                null,
                accountId,
                eventId,
                new BigDecimal("30.00"),
                PaymentStatus.PENDING,
                LocalDateTime.now()));

        Payment updated = repo.updateStatus(payment.id(), PaymentStatus.SUCCESS);

        assertThat(updated.status()).isEqualTo(PaymentStatus.SUCCESS);
    }
}
