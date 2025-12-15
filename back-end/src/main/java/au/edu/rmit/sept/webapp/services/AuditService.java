package au.edu.rmit.sept.webapp.services;   
import java.util.List;
import au.edu.rmit.sept.webapp.models.AuditLog;


public interface AuditService {
    void log(String action, String entity, Long entityId, String userEmail, String details);

    List<AuditLog> getLogs();
}


