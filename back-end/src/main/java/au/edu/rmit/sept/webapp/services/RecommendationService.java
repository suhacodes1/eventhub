package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Event;
import java.util.List;

public interface RecommendationService {
    List<Event> suggestForUser(Long currentEventId, String userEmail, int limit);
}
