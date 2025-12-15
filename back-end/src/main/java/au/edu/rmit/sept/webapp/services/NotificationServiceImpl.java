package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.Notification;
import au.edu.rmit.sept.webapp.repositories.NotificationRepository;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class NotificationServiceImpl implements NotificationService {

    private static final String TYPE_NEW_EVENT = "NEW_EVENT";

    private final NotificationRepository repository;
    private final DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm");

    public NotificationServiceImpl(NotificationRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<Notification> getNotificationsForAccount(Long accountId) {
        return repository.findByAccountId(accountId);
    }

    @Override
    public Notification createNotification(Long accountId, String type, String title, String body, Long eventId) {
        return repository.create(accountId, type, title, body, eventId);
    }

    @Override
    public void markAsRead(Long notificationId) {
        repository.markAsRead(notificationId);
    }

    @Override
    public void notifyUsersOfNewEvent(Event event) {
        if (event == null) {
            return;
        }
        String title = buildNewEventTitle(event);
        String body = buildNewEventBody(event);
        repository.createEventNotificationsForAllAccounts(TYPE_NEW_EVENT, title, body, event.id());
    }

    private String buildNewEventTitle(Event event) {
        return "New Event: " + event.title();
    }

    private String buildNewEventBody(Event event) {
        StringBuilder builder = new StringBuilder(event.title());
        if (event.startTime() != null) {
            builder.append(" starts ").append(dateFormatter.format(event.startTime()));
        }
        if (event.location() != null && !event.location().isBlank()) {
            builder.append(" at ").append(event.location());
        }
        if (event.description() != null && !event.description().isBlank()) {
            builder.append(". ").append(event.description());
        }
        return builder.toString();
    }
}
