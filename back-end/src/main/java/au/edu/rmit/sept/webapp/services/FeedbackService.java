package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Feedback;

import java.util.List;
import java.util.Optional;

public interface FeedbackService {
    Feedback saveFeedback(Long eventId, String email, int rating, String comment);

    Optional<Feedback> findMyFeedback(Long eventId, String email);

    List<Feedback> getFeedbackForEvent(Long eventId);
}
