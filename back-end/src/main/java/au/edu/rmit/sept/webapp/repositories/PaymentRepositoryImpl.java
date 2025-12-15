package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Payment;
import au.edu.rmit.sept.webapp.models.enums.PaymentStatus;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class PaymentRepositoryImpl implements PaymentRepository {

    private final DataSource source;

    public PaymentRepositoryImpl(DataSource source) {
        this.source = source;
    }

    @Override
    public Payment save(Payment payment) {
        String sql = "INSERT INTO Payments (AccountID, EventID, Amount, Status, CreatedTime) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            stmt.setLong(1, payment.accountID());
            stmt.setLong(2, payment.eventID());
            stmt.setBigDecimal(3, payment.amount());
            stmt.setString(4, payment.status().name());
            stmt.setTimestamp(5, Timestamp.valueOf(payment.createdTime()));

            stmt.executeUpdate();

            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) {
                    return new Payment(
                            keys.getLong(1),
                            payment.accountID(),
                            payment.eventID(),
                            payment.amount(),
                            payment.status(),
                            payment.createdTime());
                }
                throw new SQLException("Failed to retrieve generated ID for Payment");
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error saving payment", e);
        }
    }

    @Override
    public Optional<Payment> findById(Long id) {
        String sql = "SELECT * FROM Payments WHERE ID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, id);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return Optional.of(mapRow(rs));
            }
            return Optional.empty();
        } catch (SQLException e) {
            throw new RuntimeException("Error finding payment by ID", e);
        }
    }

    @Override
    public List<Payment> findByAccountId(Long accountId) {
        String sql = "SELECT * FROM Payments WHERE AccountID = ?";
        List<Payment> payments = new ArrayList<>();
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, accountId);
            ResultSet rs = stmt.executeQuery();
            while (rs.next()) {
                payments.add(mapRow(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error finding payments by account", e);
        }
        return payments;
    }

    @Override
    public List<Payment> findByEventId(Long eventId) {
        String sql = "SELECT * FROM Payments WHERE EventID = ?";
        List<Payment> payments = new ArrayList<>();
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, eventId);
            ResultSet rs = stmt.executeQuery();
            while (rs.next()) {
                payments.add(mapRow(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error finding payments by event", e);
        }
        return payments;
    }

    @Override
    public Payment updateStatus(Long id, PaymentStatus status) {
        String sql = "UPDATE Payments SET Status = ? WHERE ID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, status.name());
            stmt.setLong(2, id);
            stmt.executeUpdate();
            return findById(id).orElseThrow(() -> new SQLException("Payment not found after update"));
        } catch (SQLException e) {
            throw new RuntimeException("Error updating payment status", e);
        }
    }

    private Payment mapRow(ResultSet rs) throws SQLException {
        return new Payment(
                rs.getLong("ID"),
                rs.getLong("AccountID"),
                rs.getLong("EventID"),
                rs.getBigDecimal("Amount"),
                PaymentStatus.valueOf(rs.getString("Status")),
                rs.getTimestamp("CreatedTime").toLocalDateTime());
    }
}
