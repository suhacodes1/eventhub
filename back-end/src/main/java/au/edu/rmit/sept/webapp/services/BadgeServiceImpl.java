package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Badge;
import au.edu.rmit.sept.webapp.repositories.BadgeRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BadgeServiceImpl implements BadgeService {
    private final BadgeRepository badgeRepo;

    public BadgeServiceImpl(BadgeRepository badgeRepo) {
        this.badgeRepo = badgeRepo;
    }

    @Override
    public List<Badge> getAllBadges() {
        return badgeRepo.getAllBadges();
    }

    @Override
    public List<Badge> getUserBadges(int accountId) {
        return badgeRepo.getBadgesForUser(accountId);
    }

    @Override
    public void awardBadgeToUser(int accountId, int badgeId) {
        badgeRepo.awardBadge(accountId, badgeId);
    }
}
