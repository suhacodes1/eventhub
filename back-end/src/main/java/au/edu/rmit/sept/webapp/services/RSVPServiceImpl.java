package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.RSVP;
import au.edu.rmit.sept.webapp.dtos.RSVPTally;
import au.edu.rmit.sept.webapp.models.enums.RSVPStatus;
import au.edu.rmit.sept.webapp.repositories.RSVPRepository;
import au.edu.rmit.sept.webapp.models.enums.NotificationType;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.time.LocalDateTime;

@Service
public class RSVPServiceImpl implements RSVPService {

    private final RSVPRepository repo;
    private final BadgeService badgeService;
    private final NotificationService notificationService;
    private final EventService eventService;
    private final AccountService accountService;
    private final EmailService emailService;

    public RSVPServiceImpl(RSVPRepository repo, BadgeService badgeService, NotificationService notificationService, EventService eventService, AccountService accountService, EmailService emailService) {
        this.repo = repo;
        this.badgeService = badgeService;
        this.notificationService = notificationService;
        this.eventService = eventService;
        this.accountService = accountService;
        this.emailService = emailService;
    }

    // gets RSVPs based off of account id
    @Override
    public List<RSVP> getMyRsvps(Long accountId) {
        return repo.findByAccountId(accountId);
    }

    // gets umcoming rsvps
    @Override
    public List<RSVP> getMyUpcomingRsvps(Long accountId) {
        return repo.findUpcomingByAccountId(accountId);
    }

    // retrieves the event and account based off rsvp
    @Override
    public Optional<RSVP> getByEventAndAccount(Long eventId, Long accountId) {
        return repo.findByEventAndAccount(eventId, accountId);
    }

    // updates or creates the RSVP using qr code, status , eventID
    @Override
    public RSVP createOrUpdate(Long eventId, Long accountId, RSVPStatus status, String qrCodeToken) {
        RSVP rsvp = repo.save(eventId, accountId, status, qrCodeToken);

        int rsvpCount = repo.countByAccountId(accountId);

        List<Integer> newlyAwarded = new ArrayList<>();

        final int BADGE_FIRST_TIMER = 1;
        final int BADGE_FREQUENT_ATTENDEE = 2;
        final int BADGE_EVENT_ENTHUSIAST = 3;

        if (rsvpCount == 1) {
            badgeService.awardBadgeToUser(accountId.intValue(), BADGE_FIRST_TIMER);
            newlyAwarded.add(BADGE_FIRST_TIMER);
        }
        if (rsvpCount == 5) {
            badgeService.awardBadgeToUser(accountId.intValue(), BADGE_FREQUENT_ATTENDEE);
            newlyAwarded.add(BADGE_FREQUENT_ATTENDEE);
        }
        if (rsvpCount == 10) {
            badgeService.awardBadgeToUser(accountId.intValue(), BADGE_EVENT_ENTHUSIAST);
            newlyAwarded.add(BADGE_EVENT_ENTHUSIAST);
        }

        // send confirmation email
        if (rsvp.getStatus() == RSVPStatus.GOING && accountService.findById(accountId.longValue()).emailNotificationsEnabled()) {
            emailService.sendConfirmationEmail(accountService.findById(accountId.longValue()).email(), "RSVP confirmation", accountService.findById(accountId.longValue()).name(), eventService.getEventById(eventId).map(e -> e.title()).orElse("Event"), eventService.getEventById(eventId).map(e -> e.startTime()).orElse(LocalDateTime.now()), eventService.getEventById(eventId).map(e -> e.startTime()).orElse(LocalDateTime.now()), eventService.getEventById(eventId).map(e -> e.location()).orElse("Location"));
        }
        if (rsvp.getStatus() == RSVPStatus.GOING && accountService.findById(accountId.longValue()).notificationsEnabled()) {
            notificationService.createNotification(
                    accountId,
                    NotificationType.RSVP_CONFIRMATION.name(),
                    "RSVP Confirmation",
                    "You have RSVPed to " + eventService.getEventById(eventId).get().title(),
                    eventId);
        }
        rsvp.setNewlyAwardedBadges(newlyAwarded);
        return rsvp;
    }

    // cancels the RSVP
    @Override
    public void cancel(Long eventId, Long accountId) {
        repo.delete(eventId, accountId);
    }

    // gets attendees - organisers only
    @Override
    public List<Map<String, Object>> getAttendeesForEvent(Long eventId) {
        return repo.findAttendeesByEventId(eventId);
    }

    @Override
    public int getAttendantsCount(Long eventId) {
        return repo.getAttendantsCountPerEvent(eventId);
    }
}
