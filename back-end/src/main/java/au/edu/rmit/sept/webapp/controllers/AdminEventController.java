package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.services.EventService;
import au.edu.rmit.sept.webapp.services.AuditService;
import au.edu.rmit.sept.webapp.services.JWTService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/events")
public class AdminEventController {

    private final EventService service;
    private final AuditService auditService;
    private final JWTService jwtService;

    // constructor injection for services
    public AdminEventController(EventService service, AuditService auditService, JWTService jwtService) {
        this.service = service;
        this.auditService = auditService;
        this.jwtService = jwtService;
    }

    @GetMapping("/reported")
    public ResponseEntity<List<Event>> getReportedEvents() {
        return ResponseEntity.ok(service.getReportedEvents());
    }

    @PatchMapping("/{id}/report")
    public ResponseEntity<Event> reportEvent(@PathVariable Long id) {
        return ResponseEntity.ok(service.markReported(id));
    }

    @DeleteMapping("/{id}/delete")
    public ResponseEntity<?> deleteEvent(
            @PathVariable Long id,
            @CookieValue("token") String token) {

        service.deleteEvent(id);

        // get user identity from JWT token
        String email = jwtService.getEmailFromToken(token);

        // log the audit trail
        auditService.log("DELETE_EVENT", "Event", id, email, "Event deleted by admin");

        return ResponseEntity.ok("Event deleted");
    }
}
