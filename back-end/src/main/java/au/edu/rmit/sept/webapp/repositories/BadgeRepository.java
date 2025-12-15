package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Badge;
import java.util.List;

public interface BadgeRepository {
    // gets all badges
    List<Badge> getAllBadges();

    // gets badges per user
    List<Badge> getBadgesForUser(int accountId);

    // gives out badge
    void awardBadge(int accountId, int badgeId);

    // badge for comment
    int getBadgeIdByName(String name);

};
