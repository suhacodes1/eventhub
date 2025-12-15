package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.enums.EventStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface EventService {
    // gets all events
    List<Event> getAllEvents();

    // gets event by id
    Optional<Event> getEventById(Long id);

    // search events
    List<Event> searchEvents(String keyword, String tag, LocalDateTime date);

    // create events
    Event createEvent(Event event);

    // only organisers can see their events
    List<Event> findAllByOrganiserID(Long id);

    Event updateEvent(Event event);

    List<Event> getReportedEvents();

    Event markReported(Long id);

    void deleteEvent(Long id);
}
