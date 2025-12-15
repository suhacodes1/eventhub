package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Feedback;
import java.util.List;
import java.util.Optional;

public interface FeedbackRepository {
    Feedback save(Long eventId, Long accountId, int rating, String comment);

    // finds event and account
    Optional<Feedback> findByEventAndAccount(Long eventId, Long accountId);

    // finds event properly
    List<Feedback> findByEvent(Long eventId);

    // count the account id
    int countByAccountId(Long accountId);
}
