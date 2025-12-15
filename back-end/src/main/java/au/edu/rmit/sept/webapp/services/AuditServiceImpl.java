package au.edu.rmit.sept.webapp.services;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import au.edu.rmit.sept.webapp.models.AuditLog;
import au.edu.rmit.sept.webapp.repositories.AuditLogRepository;

@Service
public class AuditServiceImpl implements AuditService {

    private final JdbcTemplate jdbcTemplate;
    private final AuditLogRepository auditLogRepository;

    public AuditServiceImpl(JdbcTemplate jdbcTemplate, AuditLogRepository auditLogRepository) {
        this.jdbcTemplate = jdbcTemplate;
        this.auditLogRepository = auditLogRepository;
    }

    public void log(String action, String entity, Long entityId, String userEmail, String details) {
        String sql = "INSERT INTO audit_log (action, entity, entity_id, user_email, log_timestamp, details) " +
                "VALUES (?, ?, ?, ?, ?, ?)";
        jdbcTemplate.update(sql, action, entity, entityId, userEmail, LocalDateTime.now(), details);
    }

    @Override
    public List<AuditLog> getLogs() {
        return auditLogRepository.findAll();
    }
}
