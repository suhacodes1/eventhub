package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.repositories.AccountRepository;
import au.edu.rmit.sept.webapp.repositories.BadgeRepository;
import au.edu.rmit.sept.webapp.models.Account;
import au.edu.rmit.sept.webapp.models.Feedback;
import au.edu.rmit.sept.webapp.services.FeedbackService;
import au.edu.rmit.sept.webapp.services.JWTService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

// to get feedback 
@RestController
@RequestMapping("/api/feedbacks")
public class FeedbackController {

    // service for feedback + service for token
    private final FeedbackService feedbackService;
    private final JWTService jwtService;
    private final AccountRepository accountRepository;
    private final BadgeRepository badgeRepository;

    public FeedbackController(
            FeedbackService feedbackService,
            JWTService jwtService,
            AccountRepository accountRepository,
            BadgeRepository badgeRepository) {
        this.feedbackService = feedbackService;
        this.jwtService = jwtService;
        this.accountRepository = accountRepository;
        this.badgeRepository = badgeRepository;
    }

    // gets event and event id to store feedback
    @PostMapping("/events/{eventId}")
    public ResponseEntity<?> submit(
            @PathVariable Long eventId,
            @RequestParam int rating,
            @RequestParam(required = false) String comment,
            @CookieValue(value = "token", required = false) String token) {
        // if not logged in
        if (token == null || !jwtService.validateToken(token)) {
            return ResponseEntity.status(401).body(Map.of("message", "Not logged in"));
        }
        // if rating is not between 1–5
        if (rating < 1 || rating > 5) {
            return ResponseEntity.badRequest().body(Map.of("message", "Rating must be 1–5"));
        }
        // if comment is blank
        if (comment == null)
            comment = "";
        // if comment is more than 400 characters
        if (comment.length() > 400) {
            return ResponseEntity.badRequest().body(Map.of("message", "Comment must be ≤ 400 chars"));
        }

        try {
            // gets the email from the JWT token
            String email = jwtService.getEmailFromToken(token);
            // saves feedback through the service
            Feedback feedback = feedbackService.saveFeedback(eventId, email, rating, comment.trim());

            // get accountId (needed for badges)
            Optional<Account> accOpt = accountRepository.findByEmail(email);
            if (accOpt.isEmpty()) {
                return ResponseEntity.status(404).body(Map.of("message", "Account not found"));
            }

            Account acc = accOpt.get();
            int accountId = acc.id().intValue();

            List<Map<String, Object>> newlyAwarded = new ArrayList<>();

            // check if Reviewer badge already exists
            // check if Reviewer badge already exists
            int reviewerBadgeId = badgeRepository.getBadgeIdByName("Reviewer");
            boolean alreadyHas = badgeRepository.getBadgesForUser(accountId).stream()
                    .anyMatch(b -> b.getId() == reviewerBadgeId && b.isEarned());

            if (!alreadyHas) {
                // give them the badge the first time
                badgeRepository.awardBadge(accountId, reviewerBadgeId);
            }

            // Always return the badge in the response (so frontend can toast every time)
            newlyAwarded.add(Map.of(
                    "id", reviewerBadgeId,
                    "name", "Reviewer",
                    "earned", true));

            // return feedback + any new badges
            return ResponseEntity.ok(Map.of(
                    "message", "Feedback saved",
                    "eventId", feedback.getEventId(),
                    "rating", feedback.getRating(),
                    "comment", feedback.getComment(),
                    "newlyAwardedBadges", newlyAwarded));

        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Error: " + ex.getMessage()));
        }
    }

    // gets feedback from the form
    @GetMapping("/events/{eventId}/mine")
    public ResponseEntity<?> mine(
            @PathVariable Long eventId,
            @CookieValue(value = "token", required = false) String token) {
        // if token is not there then error message
        if (token == null || !jwtService.validateToken(token)) {
            return ResponseEntity.status(401).body(Map.of("message", "Not logged in"));
        }
        try {
            String email = jwtService.getEmailFromToken(token);
            Optional<Feedback> feedback = feedbackService.findMyFeedback(eventId, email);

            if (feedback.isPresent()) {
                return ResponseEntity.ok(Map.of(
                        "rating", feedback.get().getRating(),
                        "comment", feedback.get().getComment()));
            }
            return ResponseEntity.ok(Map.of()); // no feedback yet
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Error: " + ex.getMessage()));
        }
    }

    // Get all feedback for an event
    @GetMapping("/events/{eventId}")
    public ResponseEntity<?> getEventFeedback(@PathVariable Long eventId) {
        try {
            List<Feedback> feedbacks = feedbackService.getFeedbackForEvent(eventId);

            List<Map<String, Object>> response = new ArrayList<>();
            for (Feedback f : feedbacks) {
                Map<String, Object> map = new HashMap<>();
                map.put("id", f.getId());
                map.put("eventId", f.getEventId());
                map.put("accountId", f.getAccountId());
                map.put("rating", f.getRating());
                map.put("comment", f.getComment());
                map.put("createdAt", f.getCreatedAt());

                // --- authorName ---
                String authorName = "Anonymous";
                try {
                    var acc = accountRepository.findById(f.getAccountId()); // throws if not found
                    if (acc != null && acc.name() != null && !acc.name().isBlank()) {
                        authorName = acc.name();
                    }
                } catch (Exception ignore) {
                    // keeps "Anonymous" if account not found or any error occurs
                }
                map.put("authorName", authorName);
                response.add(map);
            }

            return ResponseEntity.ok(response);
        } catch (Exception ex) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Error: " + ex.getMessage()));
        }
    }
}
