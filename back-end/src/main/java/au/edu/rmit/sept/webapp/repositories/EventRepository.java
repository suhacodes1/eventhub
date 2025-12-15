package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.enums.EventStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface EventRepository {
    // gets all events
    List<Event> findAll();

    // finds one event
    Optional<Event> findOne(Long id);

    // searches for events based off keyword , tag and date (CHANGE TO TAGS)
    List<Event> search(String keyword, String tag, LocalDateTime date);

    // *Recommendation helpers*
    // Tags for a single event
    List<String> findTagNamesByEvent(Long eventId);

    // Tags the user has marked as interests
    List<String> findTagNamesByAccountInterests(Long accountId);

    // Upcoming events sharing ANY of the given tags, excluding a specific event
    List<Event> findUpcomingByAnyTagNames(Set<String> tagNames, Long excludeEventId, int limit);

    // Tag names from events the user has RSVPed GOING to
    List<String> findTagNamesByUserRsvps(Long accountId);

    // creates event
    Event create(Event event);

    // Updates event
    Event update(Event event);

    // gets organiser ID
    List<Event> findAllByOrganiserID(Long id);

    List<Event> findByStatus(EventStatus status);

    Event updateStatus(Long id, EventStatus status);

    void delete(Long id);

}
