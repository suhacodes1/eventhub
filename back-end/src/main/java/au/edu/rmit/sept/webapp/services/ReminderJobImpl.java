package au.edu.rmit.sept.webapp.services;

import org.springframework.stereotype.Component;
import org.springframework.scheduling.annotation.Scheduled;
import au.edu.rmit.sept.webapp.repositories.EventRepository;
import au.edu.rmit.sept.webapp.repositories.RSVPRepository;
import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.RSVP;
import java.util.List;
import au.edu.rmit.sept.webapp.models.enums.EventStatus;
import au.edu.rmit.sept.webapp.models.enums.RSVPStatus;
import java.time.LocalDateTime;
import au.edu.rmit.sept.webapp.models.enums.NotificationType;

@Component
public class ReminderJobImpl implements ReminderJob {

    private final EmailService emailService;
    private final EventRepository eventRepository;
    private final RSVPRepository rsvpRepository;
    private final AccountService accountService;
    private final NotificationService notificationService;
    
    public ReminderJobImpl(EmailService emailService, EventRepository eventRepository, RSVPRepository rsvpRepository, AccountService accountService, NotificationService notificationService) {
        this.emailService = emailService;
        this.accountService = accountService;
        this.eventRepository = eventRepository;
        this.rsvpRepository = rsvpRepository;
        this.notificationService = notificationService;
    }

    // trigger reminders every hour
    @Scheduled(cron = "0 0 * * * *")
    @Override
    public void triggerReminders() {
        System.out.println("Triggering reminders");
        List<Event> events = eventRepository.findAll();
        for (Event event : events) {
            if (event.status() == EventStatus.UPCOMING && event.startTime().isBefore(LocalDateTime.now().plusHours(1))) {
                List<RSVP> rsvps = rsvpRepository.findByEventId(event.id());
                for (RSVP rsvp : rsvps) {
                    if (rsvp.getStatus() == RSVPStatus.GOING) {
                        if (accountService.findById(rsvp.getAccountID()).emailNotificationsEnabled()) {
                            emailService.sendReminderEmail(accountService.findById(rsvp.getAccountID()).email(), "Reminder", accountService.findById(rsvp.getAccountID()).name(), event.title(), event.startTime(), event.startTime(), event.location());
                            System.out.println("Sending reminder to " + accountService.findById(rsvp.getAccountID()).email());
                        }
                        if (accountService.findById(rsvp.getAccountID()).notificationsEnabled()) {
                            notificationService.createNotification(rsvp.getAccountID(), NotificationType.REMINDER.name(), "Reminder", event.title() + " is starting soon", event.id());
                        }
                    }
                }
            }
        }
    }
}
