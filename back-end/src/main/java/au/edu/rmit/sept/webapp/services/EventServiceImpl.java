package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.enums.EventStatus;
import au.edu.rmit.sept.webapp.repositories.EventRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class EventServiceImpl implements EventService {

    private final EventRepository repo;
    private final NotificationService notificationService;

    public EventServiceImpl(EventRepository repo, NotificationService notificationService) {
        this.repo = repo;
        this.notificationService = notificationService;
    }

    // gets events - all of them
    @Override
    public List<Event> getAllEvents() {
        return repo.findAll();
    }

    // gets event by id
    @Override
    public Optional<Event> getEventById(Long id) {
        return repo.findOne(id);
    }

    // searches events based off keyword ,tag , date
    @Override
    public List<Event> searchEvents(String keyword, String tag, LocalDateTime date) {
        return repo.search(keyword, tag, date);
    }

    // only organisers sees their own events not other organisers
    @Override
    public List<Event> findAllByOrganiserID(Long id) {
        return repo.findAllByOrganiserID(id);
    }

    // create event
    @Override
    public Event createEvent(Event event) {
        Event createdEvent = repo.create(event);
        notificationService.notifyUsersOfNewEvent(createdEvent);
        return createdEvent;
    }

    // Updates a provided event
    @Override
    public Event updateEvent(Event event) {
        return repo.update(event);
    }

    // get events based off status
    @Override
    public List<Event> getReportedEvents() {
        return repo.findByStatus(EventStatus.REPORTED);
    }

    // mark reported
    @Override
    public Event markReported(Long id) {
        return repo.updateStatus(id, EventStatus.REPORTED);
    }

    // delete event
    @Override
    public void deleteEvent(Long id) {
        repo.delete(id);
    }

}
