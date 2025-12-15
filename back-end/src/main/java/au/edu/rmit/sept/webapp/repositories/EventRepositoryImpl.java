package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.enums.EventStatus;
import org.springframework.jdbc.datasource.init.UncategorizedScriptException;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.math.BigDecimal;
import java.sql.*;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Repository
public class EventRepositoryImpl implements EventRepository {

    private final DataSource source;

    public EventRepositoryImpl(DataSource source) {
        this.source = source;
    }

    // finds all events
    @Override
    public List<Event> findAll() {
        String sql = """
                    SELECT e.*, a.Name AS organiserName
                    FROM Events e
                    JOIN Accounts a ON e.CreatedBy = a.ID
                """;
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql);
                ResultSet rs = stmt.executeQuery()) {

            List<Event> events = new ArrayList<>();
            while (rs.next()) {
                events.add(mapRowToEvent(conn, rs));
            }
            return events;
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error in findAll", e);
        }
    }

    // finds events based off of organiser id
    @Override
    public List<Event> findAllByOrganiserID(Long id) {
        String sql = """
                    SELECT e.*, a.Name AS organiserName
                    FROM Events e
                    JOIN Accounts a ON e.CreatedBy = a.ID
                    WHERE e.createdBy = ?
                """;
        try {
            Connection conn = source.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql);
            stmt.setLong(1, id);

            ResultSet rs = stmt.executeQuery();

            List<Event> events = new ArrayList<>();
            while (rs.next()) {
                events.add(mapRowToEvent(conn, rs));
            }
            return events;
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error in findAllByOrganiserID", e);
        }
    }

    // gets one event
    @Override
    public Optional<Event> findOne(Long id) {
        String sql = """
                    SELECT e.*, a.Name AS organiserName
                    FROM Events e
                    JOIN Accounts a ON e.CreatedBy = a.ID
                    WHERE e.ID = ?
                """;
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapRowToEvent(conn, rs));
                }
            }
            return Optional.empty();
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error in findOne", e);
        }
    }

    @Override
    public List<String> findTagNamesByEvent(Long eventId) {
        // Get all tag names linked to a specific event
        final String sql = """
                    SELECT t.Name
                    FROM EventTags et
                    JOIN Tags t ON t.ID = et.TagID
                    WHERE et.EventID = ?
                """;
        List<String> tags = new ArrayList<>();
        try (Connection conn = source.getConnection();
                PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, eventId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    tags.add(rs.getString(1));
                }
            }
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error loading tags for event " + eventId, e);
        }
        return tags;
    }

    @Override
    public List<String> findTagNamesByAccountInterests(Long accountId) {
        // Get all user interest tags (from UserInterests table) for a given account
        String sql = """
                    SELECT i.Name
                    FROM UserInterests ui
                    JOIN Interests i ON i.ID = ui.InterestID
                    WHERE ui.AccountID = ?
                """;
        List<String> tags = new ArrayList<>();
        try (Connection conn = source.getConnection();
                PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, accountId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    tags.add(rs.getString(1).toLowerCase().trim());
                }
            }
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error loading interests for account " + accountId, e);
        }
        return tags;
    }

    @Override
    public List<Event> findUpcomingByAnyTagNames(Set<String> tagNames, Long excludeEventId, int limit) {
        // Return upcoming events that share ANY of the given tag names
        // Excludes a specific event if excludeEventId is provided
        // Limits the results to the given 'limit'
        if (tagNames == null || tagNames.isEmpty()) {
            return List.of();
        }

        final String inPlaceholders = String.join(",", Collections.nCopies(tagNames.size(), "?"));

        final String sql = """
                SELECT DISTINCT e.*, a.Name AS organiserName
                FROM Events e
                JOIN Accounts a ON e.CreatedBy = a.ID
                JOIN EventTags et ON et.EventID = e.ID
                JOIN Tags t ON t.ID = et.TagID
                WHERE (
                    (e.EndTime IS NULL AND e.StartTime >= CURRENT_TIMESTAMP)
                    OR
                    (e.EndTime IS NOT NULL AND e.EndTime >= CURRENT_TIMESTAMP)
                )
                AND t.Name IN (""" + inPlaceholders + ") " +
                (excludeEventId != null ? "AND e.ID <> ? " : "") +
                "ORDER BY e.StartTime NULLS LAST " +
                "LIMIT ?";

        List<Event> results = new ArrayList<>();
        try (Connection conn = source.getConnection();
                PreparedStatement ps = conn.prepareStatement(sql)) {

            int idx = 1;
            // fill placeholders for tag names
            for (String name : tagNames) {
                ps.setString(idx++, name);
            }
            // optionally exclude the current event
            if (excludeEventId != null) {
                ps.setLong(idx++, excludeEventId);
            }
            // add limit
            ps.setInt(idx++, limit);

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    results.add(mapRowToEvent(conn, rs)); // reuse existing mapper
                }
            }
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error finding recommended events", e);
        }
        return results;
    }

    @Override
    public List<String> findTagNamesByUserRsvps(Long accountId) {
        String sql = """
                                  SELECT DISTINCT t.Name AS tag
                FROM RSVPs r
                JOIN Events e ON e.ID = r.EventID
                JOIN EventTags et ON et.EventID = e.ID
                JOIN Tags t ON t.ID = et.TagID
                WHERE r.AccountID = ?
                AND (e.EndTime IS NULL AND e.StartTime >= CURRENT_TIMESTAMP
                     OR e.EndTime >= CURRENT_TIMESTAMP);
                                """;
        List<String> out = new ArrayList<>();
        try (Connection c = source.getConnection();
                PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setLong(1, accountId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next())
                    out.add(rs.getString("tag"));
            }
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error in findTagNamesByUserRsvps", e);
        }
        return out;
    }

    // CHANGE: to tags but searches keyword, tag and date
    @Override
    public List<Event> search(String keyword, String tag, LocalDateTime date) {
        StringBuilder query = new StringBuilder(
                "SELECT DISTINCT e.*, a.Name AS organiserName " +
                        "FROM Events e " +
                        "JOIN Accounts a ON e.CreatedBy = a.ID " +
                        "LEFT JOIN EventTags et ON e.ID = et.EventID " +
                        "LEFT JOIN Tags t ON et.TagID = t.ID " +
                        "WHERE 1=1 ");
        List<Object> params = new ArrayList<>();

        if (keyword != null && !keyword.isBlank()) {
            query.append(
                    "AND (LOWER(e.Title) LIKE ? " +
                            "OR LOWER(e.Description) LIKE ? " +
                            "OR LOWER(e.Location) LIKE ? " +
                            "OR LOWER(t.Name) LIKE ?) ");
            String like = "%" + keyword.toLowerCase() + "%";
            params.add(like);
            params.add(like);
            params.add(like);
            params.add(like);
        }

        if (tag != null && !tag.isBlank()) {
            query.append("AND LOWER(t.Name) LIKE ?");
            params.add("%" + tag.toLowerCase() + "%");
        }

        if (date != null) {
            query.append("AND StartTime >= ? ");
            params.add(Timestamp.valueOf(date));
        }

        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(query.toString())) {

            for (int i = 0; i < params.size(); i++) {
                stmt.setObject(i + 1, params.get(i));
            }

            try (ResultSet rs = stmt.executeQuery()) {
                List<Event> events = new ArrayList<>();
                while (rs.next()) {
                    events.add(mapRowToEvent(conn, rs));
                }
                return events;
            }
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error in search", e);
        }
    }

    // makes events
    @Override
    public Event create(Event event) {
        String sql = """
                    INSERT INTO Events
                    (CreatedBy, Title, Description, Status, StartTime, EndTime, CreatedTime, Location,RoomDetails, Capacity, Price)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """;

        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            LocalDateTime createdAt = LocalDateTime.now();

            stmt.setLong(1, event.createdBy());
            stmt.setString(2, event.title());
            stmt.setString(3, event.description());
            LocalDateTime now = LocalDateTime.now();
            EventStatus status;

            if (event.status() != null) {
                status = event.status();
            } else {
                // Always show to UPCOMING for new events
                status = EventStatus.UPCOMING;
            }

            stmt.setString(4, status.name());

            stmt.setTimestamp(5, Timestamp.valueOf(event.startTime()));

            if (event.endTime() != null) {
                stmt.setTimestamp(6, Timestamp.valueOf(event.endTime()));
            } else {
                stmt.setNull(6, Types.TIMESTAMP);
            }

            stmt.setTimestamp(7, Timestamp.valueOf(createdAt));
            stmt.setString(8, event.location());
            stmt.setString(9, event.roomDetails());

            if (event.capacity() != null) {
                stmt.setInt(10, event.capacity());
            } else {
                stmt.setNull(10, Types.INTEGER);
            }

            stmt.setBigDecimal(11, event.price() != null ? event.price() : BigDecimal.ZERO);

            stmt.executeUpdate();

            Long id;
            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) {
                    id = keys.getLong(1);
                } else {
                    throw new SQLException("ID not generated");
                }
            }

            if (event.tags() != null) {
                for (String tag : event.tags()) {
                    Long tagId = ensureTagExists(conn, tag);
                    try (PreparedStatement tagStmt = conn.prepareStatement(
                            "INSERT INTO EventTags(EventID, TagID) VALUES (?, ?)")) {
                        tagStmt.setLong(1, id);
                        tagStmt.setLong(2, tagId);
                        tagStmt.executeUpdate();
                    }
                }
            }

            return new Event(
                    id, event.createdBy(), event.title(), event.description(), status,
                    event.startTime(), event.endTime(), createdAt, event.location(), event.roomDetails(),
                    event.capacity(), event.price(), event.tags(), event.organiserName());
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error creating event", e);
        }
    }

    // Update event
    @Override
    public Event update(Event event) {
        String sql = """
                UPDATE Events
                SET
                    Title = ?,
                    Description = ?,
                    StartTime = ?,
                    EndTime = ?,
                    Location = ?,
                    RoomDetails = ?,
                    Capacity = ?,
                    Price = ?
                WHERE ID = ?

                                """;

        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {

            LocalDateTime createdAt = LocalDateTime.now();

            stmt.setString(1, event.title());
            stmt.setString(2, event.description());
            stmt.setTimestamp(3, Timestamp.valueOf(event.startTime()));
            if (event.endTime() != null) {
                stmt.setTimestamp(4, Timestamp.valueOf(event.endTime()));
            } else {
                stmt.setNull(4, Types.TIMESTAMP);
            }

            stmt.setString(5, event.location());
            stmt.setString(6, event.roomDetails());

            if (event.capacity() != null) {
                stmt.setInt(7, event.capacity());
            } else {
                stmt.setNull(7, Types.INTEGER);
            }

            stmt.setBigDecimal(8, event.price() != null ? event.price() : BigDecimal.ZERO);
            stmt.setLong(9, event.id());

            stmt.executeUpdate();

            deleteEventTags(conn, event.id());

            if (event.tags() != null) {
                for (String tag : event.tags()) {
                    Long tagId = ensureTagExists(conn, tag);
                    try (PreparedStatement tagStmt = conn.prepareStatement(
                            "INSERT INTO EventTags(EventID, TagID) VALUES (?, ?)")) {
                        tagStmt.setLong(1, event.id());
                        tagStmt.setLong(2, tagId);
                        tagStmt.executeUpdate();
                    }
                }
            }

            return new Event(
                    event.id(), event.createdBy(), event.title(), event.description(), event.status(),
                    event.startTime(), event.endTime(), createdAt, event.location(), event.roomDetails(),
                    event.capacity(), event.price(), event.tags(),
                    event.organiserName());
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error updating event", e);
        }
    }

    @Override
    public List<Event> findByStatus(EventStatus status) {
        String sql = """
                    SELECT e.*, a.Name AS organiserName
                    FROM Events e
                    JOIN Accounts a ON e.CreatedBy = a.ID
                    WHERE e.Status = ?
                """;
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, status.name());
            try (ResultSet rs = stmt.executeQuery()) {
                List<Event> events = new ArrayList<>();
                while (rs.next()) {
                    events.add(mapRowToEvent(conn, rs));
                }
                return events;
            }
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error in findByStatus", e);
        }
    }

    @Override
    public Event updateStatus(Long id, EventStatus status) {
        String sql = "UPDATE Events SET Status = ? WHERE ID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, status.name());
            stmt.setLong(2, id);
            stmt.executeUpdate();
            return findOne(id).orElseThrow(() -> new SQLException("Event not found after update"));
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error in updateStatus", e);
        }
    }

    // helper method - makes sure tag is there
    private Long ensureTagExists(Connection conn, String tagName) throws SQLException {
        try (PreparedStatement check = conn.prepareStatement("SELECT ID FROM Tags WHERE Name = ?")) {
            check.setString(1, tagName);
            try (ResultSet rs = check.executeQuery()) {
                if (rs.next()) {
                    return rs.getLong("ID");
                }
            }
        }
        try (PreparedStatement insert = conn.prepareStatement(
                "INSERT INTO Tags(Name) VALUES (?)", Statement.RETURN_GENERATED_KEYS)) {
            insert.setString(1, tagName);
            insert.executeUpdate();
            try (ResultSet keys = insert.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getLong(1);
                } else {
                    throw new SQLException("Failed to insert tag");
                }
            }
        }
    }

    // Helper method, deletes existing eventTag records
    private void deleteEventTags(Connection conn, Long eventID) {
        String sql = "DELETE FROM EventTags WHERE EventID = ?";
        try (PreparedStatement tagStmt = conn.prepareStatement(sql)) {
            tagStmt.setLong(1, eventID);
            tagStmt.executeUpdate();
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Failed in delete", e);
        }
    }

    // helper method - gets tags for this event
    private Event mapRowToEvent(Connection conn, ResultSet rs) throws SQLException {
        Long eventId = rs.getLong("ID");

        List<String> tags = new ArrayList<>();
        try (PreparedStatement tagStmt = conn.prepareStatement(
                "SELECT t.Name FROM Tags t JOIN EventTags et ON t.ID = et.TagID WHERE et.EventID = ?")) {
            tagStmt.setLong(1, eventId);
            try (ResultSet tagRs = tagStmt.executeQuery()) {
                while (tagRs.next()) {
                    tags.add(tagRs.getString("Name"));
                }
            }
        }
        // gets new event
        return new Event(
                eventId,
                rs.getLong("CreatedBy"),
                rs.getString("Title"),
                rs.getString("Description"),
                EventStatus.valueOf(rs.getString("Status")),
                rs.getObject("StartTime", LocalDateTime.class),
                rs.getObject("EndTime", LocalDateTime.class),
                rs.getObject("CreatedTime", LocalDateTime.class),
                rs.getString("Location"),
                rs.getString("RoomDetails"),
                rs.getObject("Capacity") != null ? rs.getInt("Capacity") : null,
                rs.getBigDecimal("Price"),
                tags,
                rs.getString("organiserName"));
    }

    @Override
    public void delete(Long id) {
        String sql = "DELETE FROM Events WHERE ID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, id);
            stmt.executeUpdate();
            if (findOne(id).isPresent()) {
                throw new SQLException("Event still exists after delete: " + id);
            }
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Failed in delete", e);
        }
    }
}
