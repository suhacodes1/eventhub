package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.RSVP;
import au.edu.rmit.sept.webapp.dtos.RSVPTally;

import au.edu.rmit.sept.webapp.models.enums.RSVPStatus;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Repository;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import javax.sql.DataSource;
import java.sql.*;
import java.util.*;

@Repository
public class RSVPRepositoryImpl implements RSVPRepository {

    private final DataSource source;

    public RSVPRepositoryImpl(DataSource source) {
        this.source = source;
    }

    // gets all rsvp based off account id
    @Override
    public List<RSVP> findByAccountId(Long accountId) {
        String sql = "SELECT * FROM RSVPs WHERE AccountID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, accountId);
            ResultSet rs = stmt.executeQuery();

            List<RSVP> list = new ArrayList<>();
            while (rs.next()) {
                list.add(mapRowToRSVP(rs));
            }
            return list;
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching RSVPs", e);
        }
    }

    // gets upcoming event based off account id
    @Override
    public List<RSVP> findUpcomingByAccountId(Long accountId) {
        String sql = "SELECT r.* FROM RSVPs r " +
                "JOIN Events e ON r.EventID = e.ID " +
                "WHERE r.AccountID = ? " +
                "  AND r.Status = 'GOING' " +
                "  AND e.StartTime >= CURRENT_TIMESTAMP " +
                "ORDER BY e.StartTime ASC";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, accountId);
            ResultSet rs = stmt.executeQuery();

            List<RSVP> list = new ArrayList<>();
            while (rs.next()) {
                list.add(mapRowToRSVP(rs));
            }
            return list;
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching upcoming RSVPs", e);
        }
    }

    // finds events and account from rsvp
    @Override
    public Optional<RSVP> findByEventAndAccount(Long eventId, Long accountId) {
        String sql = "SELECT * FROM RSVPs WHERE EventID = ? AND AccountID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, eventId);
            stmt.setLong(2, accountId);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return Optional.of(mapRowToRSVP(rs));
            }
            return Optional.empty();
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching RSVP", e);
        }
    }

    @Override
    public int getAttendantsCountPerEvent(Long id) { 
        try (Connection conn = source.getConnection();
            PreparedStatement stmt = conn.prepareStatement("SELECT COUNT(*) FROM RSVPs WHERE eventID = ? AND status = 'GOING'")) {
            stmt.setLong(1, id);
            
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return rs.getInt(1);
            }
            return 0;
        } catch (SQLException e) {
            throw new RuntimeException("Error getting rsvp count", e);
        }
    }

    // Collects tally of RSVP types per event
    @Override
    public Optional<RSVPTally> getRSVPTallyPerEvent(Long id) {
        String sql = """
                 SELECT
                     eventID,
                     COALESCE(SUM(CASE WHEN status = 'GOING' THEN 1 ELSE 0 END), 0),
                     COALESCE(SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END), 0)
                FROM RSVPs
                WHERE eventID = ?
                GROUP BY eventID
                """;
        try {
            Connection conn = source.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql);

            stmt.setLong(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(new RSVPTally(
                            rs.getLong(1),
                            rs.getInt(2),
                            rs.getInt(3)));
                }
            }
            return Optional.empty();
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching RSVP tally, ", e);
        }
    }

    // saves rsvp
    @Override
    public RSVP save(Long eventId, Long accountId, RSVPStatus status, String qrCodeToken) {
        // updates rsvp
        final String updateSql = "UPDATE RSVPs SET Status = ?, QRCodeToken = ? WHERE EventID = ? AND AccountID = ?";
        final String insertSql = "INSERT INTO RSVPs (EventID, AccountID, Status, QRCodeToken, CreatedAt) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)";
        try (Connection conn = source.getConnection()) {
            try (PreparedStatement u = conn.prepareStatement(updateSql)) {
                u.setString(1, status.name());
                u.setString(2, qrCodeToken);
                u.setLong(3, eventId);
                u.setLong(4, accountId);
                int updated = u.executeUpdate();
                // if updated, return the rsvp
                if (updated > 0) {
                    try (PreparedStatement sel = conn.prepareStatement("SELECT ID FROM RSVPs WHERE EventID = ? AND AccountID = ?")) {
                        sel.setLong(1, eventId);
                        sel.setLong(2, accountId);
                        try (ResultSet rs = sel.executeQuery()) {
                            Long id = rs.next() ? rs.getLong(1) : null;
                            return new RSVP(id, eventId, accountId, status, qrCodeToken);
                        }
                    }
                }
            }
            // if not updated, insert the rsvp
            try (PreparedStatement i = conn.prepareStatement(insertSql, Statement.RETURN_GENERATED_KEYS)) {
                i.setLong(1, eventId);
                i.setLong(2, accountId);
                i.setString(3, status.name());
                i.setString(4, qrCodeToken);
                i.executeUpdate();
                Long id = null;
                try (ResultSet keys = i.getGeneratedKeys()) {
                    if (keys.next()) id = keys.getLong(1);
                }
                return new RSVP(id, eventId, accountId, status, qrCodeToken);
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error saving RSVP", e);
        }
    }

    // gets rsvp for event (organisers only)
    @Override
    public List<RSVP> findByEventId(Long eventId) {
        String sql = "SELECT * FROM RSVPs WHERE EventID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, eventId);
            ResultSet rs = stmt.executeQuery();

            List<RSVP> list = new ArrayList<>();
            while (rs.next()) {
                list.add(mapRowToRSVP(rs));
            }
            return list;
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching RSVPs for event", e);
        }
    }

    // gives all rsvps for the event
    @Override
    public List<Map<String, Object>> findAttendeesByEventId(Long eventId) {
        String sql = """
                    SELECT r.ID, r.EventID, r.AccountID, r.Status, r.QRCodeToken,
                           r.CreatedAt, a.Name, a.Email
                    FROM RSVPs r
                    JOIN Accounts a ON r.AccountID = a.ID
                    WHERE r.EventID = ?
                """;

        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, eventId);
            ResultSet rs = stmt.executeQuery();

            List<Map<String, Object>> attendees = new ArrayList<>();
            while (rs.next()) {
                Map<String, Object> attendee = new HashMap<>();
                attendee.put("id", rs.getLong("ID"));
                attendee.put("accountId", rs.getLong("AccountID"));
                attendee.put("status", rs.getString("Status"));
                attendee.put("qrCodeToken", rs.getString("QRCodeToken"));
                attendee.put("name", rs.getString("Name"));
                attendee.put("email", rs.getString("Email"));
                attendee.put("dateOfRsvp", rs.getTimestamp("CreatedAt"));
                attendees.add(attendee);
            }
            return attendees;

        } catch (SQLException e) {
            throw new RuntimeException("Error fetching attendees for event", e);
        }
    }

    // deletes rsvp
    @Override
    public void delete(Long eventId, Long accountId) {
        String sql = "DELETE FROM RSVPs WHERE EventID = ? AND AccountID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, eventId);
            stmt.setLong(2, accountId);
            stmt.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException("Error deleting RSVP", e);
        }
    }

    // for badges - make sure the badges are given correctly
    @Override
    public int countByAccountId(Long accountId) {
        String sql = "SELECT COUNT(*) FROM RSVPs WHERE AccountID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, accountId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next())
                    return rs.getInt(1);
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error counting RSVPs for accountId " + accountId, e);
        }
        return 0;
    }

    // helper method - gets new rsvps
    private RSVP mapRowToRSVP(ResultSet rs) throws SQLException {
        return new RSVP(
                rs.getLong("ID"),
                rs.getLong("EventID"),
                rs.getLong("AccountID"),
                RSVPStatus.valueOf(rs.getString("Status")),
                rs.getString("QRCodeToken"));
    }

    // finds most recent RSVP'd events for user
    @Override
    public List<Long> findRecentRSVPEventIds(Long accountId, int limit) {
        final String sql = """
            SELECT e.ID
            FROM RSVPs r
            JOIN Events e ON e.ID = r.EventID
            WHERE r.AccountID = ?
            ORDER BY COALESCE(e.StartTime, r.ID) DESC
            LIMIT ?
            """;
        try (Connection c = source.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setLong(1, accountId);
            ps.setInt(2, Math.max(1, limit));
            try (ResultSet rs = ps.executeQuery()) {
                List<Long> ids = new ArrayList<>();
                while (rs.next()) ids.add(rs.getLong(1));
                return ids;
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error loading recent RSVP event ids", e);
        }
    }
}
