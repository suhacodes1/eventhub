package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.services.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

// rest controller for events 
@RestController
@RequestMapping("/api/events")
public class EventController {
    // creates a service
    private final EventService service;

    // sets service
    public EventController(EventService service) {
        this.service = service;
    }

    // checks to get all the events
    @GetMapping("")
    public ResponseEntity<List<Event>> getAllEvents() {
        return ResponseEntity.ok(service.getAllEvents());
    }

    // according to id the event gets the details (useful for view all page)
    @GetMapping("/{id}")
    public ResponseEntity<?> getEventById(@PathVariable Long id) {
        return service.getEventById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).body("Event not found"));
    }

    // search (only if logged in)
    @GetMapping("/search")
    public ResponseEntity<List<Event>> searchEvents(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String date) {
        // date setting for search
        LocalDateTime parsedDate = null;
        if (date != null && !date.isBlank()) {
            parsedDate = LocalDateTime.parse(date + "T00:00:00");
        }
        return ResponseEntity.ok(service.searchEvents(keyword, tag, parsedDate));
    }

    // function to create event
    @PostMapping("")
    public ResponseEntity<Event> createEvent(@RequestBody Event event) {
        return ResponseEntity.ok(service.createEvent(event));
    }

    // make sure only organiser see only their events
    @GetMapping("/organiser/{id}")
    public List<Event> getEventsByOrganiser(@PathVariable Long id) {
        return service.findAllByOrganiserID(id);
    }

    @PutMapping("/edit")
    public ResponseEntity<Event> update(@RequestBody Event event) {
        return ResponseEntity.ok(service.updateEvent(event));
    }
}
