package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.enums.Role;
import au.edu.rmit.sept.webapp.services.JWTService;
import au.edu.rmit.sept.webapp.services.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService service;
    private final JWTService jwt;

    public RecommendationController(RecommendationService service, JWTService jwt) {
        this.service = service;
        this.jwt = jwt;
    }

    // event-specific suggestions
    @GetMapping("/events/{eventId}")
    public ResponseEntity<?> suggestForEvent(@PathVariable Long eventId,
            @CookieValue(value = "token", required = false) String token,
            @RequestParam(defaultValue = "6") int limit) {
        if (token == null || !jwt.validateToken(token)) {
            return ResponseEntity.status(401).body(Map.of("message", "Not logged in"));
        }
        String role = jwt.getRoleFromToken(token);
        if (role == null || !role.equalsIgnoreCase(Role.STUDENT.name())) {
            return ResponseEntity.ok(List.of()); // organizers/admins: no suggestions
        }

        String email = jwt.getEmailFromToken(token);
        List<Event> events = service.suggestForUser(eventId, email, limit);

        return ResponseEntity.ok(toResponse(events));
    }

    // user dashboard recommendations (not tied to eventId)
    @GetMapping("/user")
    public ResponseEntity<?> suggestForUser(@CookieValue(value = "token", required = false) String token,
            @RequestParam(defaultValue = "6") int limit) {
        if (token == null || !jwt.validateToken(token)) {
            return ResponseEntity.status(401).body(Map.of("message", "Not logged in"));
        }
        String role = jwt.getRoleFromToken(token);
        if (role == null || !role.equalsIgnoreCase(Role.STUDENT.name())) {
            return ResponseEntity.ok(List.of());
        }

        String email = jwt.getEmailFromToken(token);
        List<Event> events = service.suggestForUser(null, email, limit);

        return ResponseEntity.ok(toResponse(events));
    }

    // helper to map Events to JSON maps
    private List<Map<String, Object>> toResponse(List<Event> events) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Event e : events) {
            Map<String, Object> m = new HashMap<>();
            m.put("id", e.id());
            m.put("title", e.title());
            m.put("startTime", e.startTime());
            m.put("endTime", e.endTime());
            m.put("location", e.location());
            m.put("price", e.price());
            m.put("tags", e.tags());
            out.add(m);
        }
        return out;
    }
}
