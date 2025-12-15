package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Feedback;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class FeedbackRepositoryImpl implements FeedbackRepository {

    private final DataSource source;

    public FeedbackRepositoryImpl(DataSource source) {
        this.source = source;
    }

    @Override
    public Feedback save(Long eventId, Long accountId, int rating, String comment) {
        String sql = """
                INSERT INTO Feedback (EventID, AccountID, Rating, Comment, CreatedTime)
                VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
                """;
        try (Connection conn = source.getConnection();
                PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setLong(1, eventId);
            ps.setLong(2, accountId);
            ps.setInt(3, rating);
            ps.setString(4, comment);
            ps.executeUpdate();

            Feedback saved;
            try (ResultSet rs = ps.getGeneratedKeys()) {
                if (rs.next()) {
                    saved = new Feedback(
                            rs.getLong(1), eventId, accountId, rating, comment, LocalDateTime.now());
                } else {
                    saved = new Feedback(null, eventId, accountId, rating, comment, LocalDateTime.now());
                }
            }

            awardReviewerBadge(accountId, conn);

            return saved;
        } catch (SQLException e) {
            throw new RuntimeException("Error saving feedback", e);
        }
    }

    // helper method for badges
    private void awardReviewerBadge(Long accountId, Connection conn) {
        String getBadgeIdSql = "SELECT id FROM Badges WHERE name = 'Reviewer'";
        try (PreparedStatement stmt = conn.prepareStatement(getBadgeIdSql);
                ResultSet rs = stmt.executeQuery()) {

            if (rs.next()) {
                int badgeId = rs.getInt("id");

                String updateSql = "UPDATE AccountBadges SET AwardedDate = CURRENT_TIMESTAMP WHERE AccountID = ? AND BadgeID = ?";
                String insertSql = "INSERT INTO AccountBadges (AccountID, BadgeID, AwardedDate) VALUES (?, ?, CURRENT_TIMESTAMP)";

                int updated;
                try (PreparedStatement updateStmt = conn.prepareStatement(updateSql)) {
                    updateStmt.setLong(1, accountId);
                    updateStmt.setInt(2, badgeId);
                    updated = updateStmt.executeUpdate();
                }

                if (updated == 0) {
                    try (PreparedStatement insertStmt = conn.prepareStatement(insertSql)) {
                        insertStmt.setLong(1, accountId);
                        insertStmt.setInt(2, badgeId);
                        insertStmt.executeUpdate();
                    }
                }
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error awarding Reviewer badge", e);
        }
    }

    @Override
    public Optional<Feedback> findByEventAndAccount(Long eventId, Long accountId) {
        String sql = "SELECT * FROM Feedback WHERE EventID = ? AND AccountID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, eventId);
            ps.setLong(2, accountId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapRow(rs));
                }
            }
            return Optional.empty();
        } catch (SQLException e) {
            throw new RuntimeException("Error finding feedback by event and account", e);
        }
    }

    @Override
    public List<Feedback> findByEvent(Long eventId) {
        String sql = "SELECT * FROM Feedback WHERE EventID = ? ORDER BY CreatedTime DESC";
        List<Feedback> feedbackList = new ArrayList<>();
        try (Connection conn = source.getConnection();
                PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, eventId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    feedbackList.add(mapRow(rs));
                }
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error finding feedback for event", e);
        }
        return feedbackList;
    }

    @Override
    public int countByAccountId(Long accountId) {
        String sql = "SELECT COUNT(*) FROM Feedback WHERE AccountID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, accountId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getInt(1) : 0;
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error counting feedbacks by account", e);
        }
    }

    private Feedback mapRow(ResultSet rs) throws SQLException {
        return new Feedback(
                rs.getLong("ID"),
                rs.getLong("EventID"),
                rs.getLong("AccountID"),
                rs.getInt("Rating"),
                rs.getString("Comment"),
                rs.getTimestamp("CreatedTime").toLocalDateTime());
    }
}
