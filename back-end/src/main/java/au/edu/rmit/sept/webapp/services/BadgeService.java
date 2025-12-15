package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Badge;
import java.util.List;

public interface BadgeService {
    // gets all badges - display purposes
    List<Badge> getAllBadges();

    // badges allocated for the user
    List<Badge> getUserBadges(int accountId);

    // gives out badges
    void awardBadgeToUser(int accountId, int badgeId);
}
