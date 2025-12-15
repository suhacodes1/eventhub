package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Feedback;
import au.edu.rmit.sept.webapp.repositories.AccountRepository;
import au.edu.rmit.sept.webapp.repositories.FeedbackRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FeedbackServiceImpl implements FeedbackService {

    private final FeedbackRepository feedbackRepo;
    private final AccountRepository accountRepo;

    public FeedbackServiceImpl(FeedbackRepository feedbackRepo, AccountRepository accountRepo) {
        this.feedbackRepo = feedbackRepo;
        this.accountRepo = accountRepo;
    }

    @Override
    public Feedback saveFeedback(Long eventId, String email, int rating, String comment) {
        // find accountId from email
        Long accountId = accountRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found for email: " + email))
                .id();

        return feedbackRepo.save(eventId, accountId, rating, comment);
    }

    @Override
    public Optional<Feedback> findMyFeedback(Long eventId, String email) {
        Long accountId = accountRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found for email: " + email))
                .id();

        return feedbackRepo.findByEventAndAccount(eventId, accountId);
    }

    @Override
    public List<Feedback> getFeedbackForEvent(Long eventId) {
        return feedbackRepo.findByEvent(eventId);
    }
}
