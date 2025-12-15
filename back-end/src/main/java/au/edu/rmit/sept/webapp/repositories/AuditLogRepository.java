package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.AuditLog;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.sql.Timestamp;

@Repository
public class AuditLogRepository {
    private final JdbcTemplate jdbcTemplate;

    public AuditLogRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void save(AuditLog log) {
        String sql = "INSERT INTO audit_log (action, entity, entity_id, user_email, log_timestamp, details) VALUES (?, ?, ?, ?, ?, ?)";
        jdbcTemplate.update(sql,
                log.action(),
                log.entity(),
                log.entityId(),
                log.userEmail(),
                Timestamp.valueOf(log.logTimestamp()),
                log.details());
    }

    public List<AuditLog> findAll() {
        String sql = "SELECT * FROM audit_log ORDER BY log_timestamp DESC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> mapRow(rs));
    }

    private AuditLog mapRow(ResultSet rs) throws SQLException {
        return new AuditLog(
                rs.getLong("id"),
                rs.getString("action"),
                rs.getString("entity"),
                rs.getLong("entity_id"),
                rs.getString("user_email"),
                rs.getTimestamp("log_timestamp").toLocalDateTime(),
                rs.getString("details"));
    }
}
