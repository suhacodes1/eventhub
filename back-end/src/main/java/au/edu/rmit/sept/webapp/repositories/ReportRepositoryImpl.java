package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Report;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.*;

@Repository
public class ReportRepositoryImpl implements ReportRepository {

    private final DataSource source;

    public ReportRepositoryImpl(DataSource source) {
        this.source = source;
    }

    @Override
    public List<Report> findAll() {
        String sql = "SELECT * FROM ReportedEvents";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            ResultSet rs = stmt.executeQuery();
            List<Report> list = new ArrayList<>();
            while (rs.next()) {
                list.add(mapRowToReport(rs));
            }
            return list;
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching reports", e);
        }
    }

    @Override
    public List<Report> findByEventId(Long id) {
        String sql = "SELECT * FROM ReportedEvents WHERE EventID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, id);
            ResultSet rs = stmt.executeQuery();
            List<Report> list = new ArrayList<>();
            if (rs.next()) {
                list.add(mapRowToReport(rs));
            }
            return list;
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching report by ID", e);
        }
    }

    @Override
    public Report save(Report report) {
        String sql = "INSERT INTO ReportedEvents (EventID, ReportedBy, Reason, CreatedTime) VALUES (?, ?, ?, ?)";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, report.eventID());
            stmt.setLong(2, report.reportedBy());
            stmt.setString(3, report.reason());
            stmt.setTimestamp(4, Timestamp.valueOf(LocalDateTime.now()));
            stmt.executeUpdate();
            return report;
        } catch (SQLException e) {
            throw new RuntimeException("Error saving report", e);
        }
    }

    @Override
    public Report findByEventIdAndUserId(Long eventId, Long userId) {
        String sql = "SELECT * FROM ReportedEvents WHERE EventID = ? AND ReportedBy = ?";
        try (Connection conn = source.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setLong(1, eventId);
            stmt.setLong(2, userId);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return mapRowToReport(rs);
            } else {
                return null;
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching report by EventID and UserID", e);
        }
    }

    // helper method - gets new reports
    private Report mapRowToReport(ResultSet rs) throws SQLException {
        Long eventId = rs.getLong("EventID");
        Long reportedBy = rs.getLong("ReportedBy");
        String reason = rs.getString("Reason");
        Timestamp ts = rs.getTimestamp("CreatedTime");
        LocalDateTime createdTime = (ts != null) ? ts.toLocalDateTime() : null;

        return new Report(eventId, reportedBy, reason, createdTime);
    }



}