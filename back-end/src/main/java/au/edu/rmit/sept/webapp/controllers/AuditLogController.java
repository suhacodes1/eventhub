package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.services.AuditService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;
import au.edu.rmit.sept.webapp.models.AuditLog;

@RestController
@RequestMapping("/api/admin")
public class AuditLogController {
    private final AuditService auditService;
    
    public AuditLogController(AuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping("/logs")
    public ResponseEntity<List<AuditLog>> getLogs() {
        return ResponseEntity.ok(auditService.getLogs());
    }
}
