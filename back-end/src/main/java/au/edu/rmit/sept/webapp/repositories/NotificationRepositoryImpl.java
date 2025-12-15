package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Notification;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Repository
public class NotificationRepositoryImpl implements NotificationRepository {

    private final DataSource source;

    public NotificationRepositoryImpl(DataSource source) {
        this.source = source;
    }

    @Override
    public List<Notification> findByAccountId(Long accountId) {
        String sql = """
                SELECT ID, AccountID, Type, Title, Body, EventID, IsRead, CreatedTime
                FROM Notifications
                WHERE AccountID = ?
                ORDER BY CreatedTime DESC
                """;
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, accountId);
            try (ResultSet rs = stmt.executeQuery()) {
                List<Notification> notifications = new ArrayList<>();
                while (rs.next()) {
                    notifications.add(mapRow(rs));
                }
                return notifications;
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching notifications for account " + accountId, e);
        }
    }

    @Override
    public Notification create(Long accountId, String type, String title, String body, Long eventId) {
        String sql = """
                INSERT INTO Notifications (AccountID, Type, Title, Body, EventID, IsRead, CreatedTime)
                VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                """;
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setLong(1, accountId);
            stmt.setString(2, type);
            stmt.setString(3, title);
            stmt.setString(4, body);
            if (eventId != null) {
                stmt.setLong(5, eventId);
            } else {
                stmt.setNull(5, Types.BIGINT);
            }
            stmt.setBoolean(6, false);

            stmt.executeUpdate();

            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) {
                    long id = keys.getLong(1);
                    return new Notification(id, accountId, type, title, body, eventId, false, LocalDateTime.now());
                }
                throw new SQLException("No generated key returned for notification insert");
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error creating notification", e);
        }
    }

    @Override
    public void markAsRead(Long notificationId) {
        String sql = "UPDATE Notifications SET IsRead = TRUE WHERE ID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, notificationId);
            stmt.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException("Error marking notification as read" , e);
        }
    }

    @Override
    public void createEventNotificationsForAllAccounts(String type, String title, String body, Long eventId) {
        String sql = """
                INSERT INTO Notifications (AccountID, Type, Title, Body, EventID, IsRead, CreatedTime)
                SELECT a.ID, ?, ?, ?, ?, FALSE, CURRENT_TIMESTAMP
                FROM Accounts a
                WHERE a.Active = TRUE AND (a.notifications_enabled IS NULL OR a.notifications_enabled = TRUE)
                """;
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, type);
            stmt.setString(2, title);
            stmt.setString(3, body);
            if (eventId != null) {
                stmt.setLong(4, eventId);
            } else {
                stmt.setNull(4, Types.BIGINT);
            }

            stmt.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException("Error creating event notifications", e);
        }
    }

    private Notification mapRow(ResultSet rs) throws SQLException {
        Long relatedEventId = rs.getObject("EventID") != null ? rs.getLong("EventID") : null;
        Timestamp created = rs.getTimestamp("CreatedTime");
        LocalDateTime createdTime = created != null ? created.toLocalDateTime() : null;
        return new Notification(
                rs.getLong("ID"),
                rs.getLong("AccountID"),
                rs.getString("Type"),
                rs.getString("Title"),
                rs.getString("Body"),
                relatedEventId,
                rs.getBoolean("IsRead"),
                createdTime);
    }
}
