package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.repositories.AccountRepository;
import au.edu.rmit.sept.webapp.repositories.EventRepository;
import au.edu.rmit.sept.webapp.repositories.RSVPRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class RecommendationServiceImpl implements RecommendationService {

    private final EventRepository eventRepo;
    private final RSVPRepository rsvpRepo;
    private final AccountRepository accountRepo;

    public RecommendationServiceImpl(
            EventRepository eventRepo,
            RSVPRepository rsvpRepo,
            AccountRepository accountRepo) {
        this.eventRepo = eventRepo;
        this.rsvpRepo = rsvpRepo;
        this.accountRepo = accountRepo;
    }

    /**
     * Suggest events for a student based on:
     * - tags from the student's RSVPs,
     * - the student's saved interests,
     * Falls back to empty if no signals found.
     */
    @Override
    public List<Event> suggestForUser(Long currentEventId, String userEmail, int limit) {
        Long accountId = accountRepo.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("Account not found for email: " + userEmail))
                .id();

        // Gather tags from RSVPs
        Set<String> tags = new HashSet<>(eventRepo.findTagNamesByUserRsvps(accountId));

        tags.addAll(eventRepo.findTagNamesByAccountInterests(accountId));

        // Tags from RSVPs (only upcoming events — query updated in repo)
        eventRepo.findTagNamesByUserRsvps(accountId)
                .forEach(t -> tags.add(t.toLowerCase().trim()));

        // Tags from the student's saved interests
        eventRepo.findTagNamesByAccountInterests(accountId)
                .forEach(t -> tags.add(t.toLowerCase().trim()));

        // Tags from the current event
        if (currentEventId != null) {
            eventRepo.findTagNamesByEvent(currentEventId)
                    .forEach(t -> tags.add(t.toLowerCase().trim()));
        }

        if (tags.isEmpty()) {
            return Collections.emptyList();
        }

        // Fetch events matching ANY of the tags
        List<Event> recs = eventRepo.findUpcomingByAnyTagNames(tags, currentEventId, limit);
        return (recs != null) ? recs : Collections.emptyList();
    }
}
