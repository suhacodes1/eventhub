package au.edu.rmit.sept.webapp.models;

import java.time.LocalDateTime;

public record AuditLog(
                Long id,
                String action,
                String entity,
                Long entityId,
                String userEmail,
                LocalDateTime logTimestamp,
                String details) {
}
