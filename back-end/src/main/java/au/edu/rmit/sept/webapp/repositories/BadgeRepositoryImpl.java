package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Badge;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

@Repository
public class BadgeRepositoryImpl implements BadgeRepository {

    private final DataSource source;

    public BadgeRepositoryImpl(DataSource source) {
        this.source = source;
    }

    // gets the badges for display
    @Override
    public List<Badge> getAllBadges() {
        List<Badge> badges = new ArrayList<>();
        String sql = "SELECT * FROM Badges";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql);
                ResultSet rs = stmt.executeQuery()) {

            while (rs.next()) {
                badges.add(new Badge(
                        rs.getLong("id"),
                        rs.getString("name"),
                        rs.getString("description"),
                        rs.getString("criteria")));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching all badges", e);
        }
        return badges;
    }

    // gets badge per user
    @Override
    public List<Badge> getBadgesForUser(int accountId) {
        List<Badge> badges = new ArrayList<>();
        String sql = """
                    SELECT b.id, b.name, b.description, b.criteria,
                           CASE WHEN ab.BadgeID IS NOT NULL THEN TRUE ELSE FALSE END AS earned,
                           ab.AwardedDate
                    FROM Badges b
                    LEFT JOIN AccountBadges ab
                      ON b.id = ab.BadgeID AND ab.AccountID = ?
                """;
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, accountId);
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    Badge badge = new Badge(
                            rs.getLong("id"),
                            rs.getString("name"),
                            rs.getString("description"),
                            rs.getString("criteria"));
                    badge.setEarned(rs.getBoolean("earned"));
                    badge.setAwardedDate(
                            rs.getTimestamp("AwardedDate") != null
                                    ? rs.getTimestamp("AwardedDate").toLocalDateTime().toString()
                                    : null);
                    badges.add(badge);
                }
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching user badges", e);
        }
        return badges;
    }

    // gives out badge per award - easier to track
    @Override
    public void awardBadge(int accountId, int badgeId) {
        String updateSql = "UPDATE AccountBadges SET AwardedDate = CURRENT_TIMESTAMP WHERE AccountID = ? AND BadgeID = ?";
        String insertSql = "INSERT INTO AccountBadges (AccountID, BadgeID, AwardedDate) VALUES (?, ?, CURRENT_TIMESTAMP)";
        try (Connection conn = source.getConnection()) {
            int updated;
            try (PreparedStatement updateStmt = conn.prepareStatement(updateSql)) {
                updateStmt.setInt(1, accountId);
                updateStmt.setInt(2, badgeId);
                updated = updateStmt.executeUpdate();
            }
            if (updated == 0) {
                try (PreparedStatement insertStmt = conn.prepareStatement(insertSql)) {
                    insertStmt.setInt(1, accountId);
                    insertStmt.setInt(2, badgeId);
                    insertStmt.executeUpdate();
                }
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error awarding badge", e);
        }
    }

    // add helper method for badges
    public int getBadgeIdByName(String name) {
        String sql = "SELECT id FROM Badges WHERE name = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, name);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return rs.getInt("id");
                } else {
                    throw new SQLException("Badge not found: " + name);
                }
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching badge ID", e);
        }
    }

}
