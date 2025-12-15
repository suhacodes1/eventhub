package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.models.Badge;
import au.edu.rmit.sept.webapp.services.BadgeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BadgeController {

    private final BadgeService badgeService;

    public BadgeController(BadgeService badgeService) {
        this.badgeService = badgeService;
    }

    // gets all badges to display
    @GetMapping("/badges")
    public List<Badge> getAllBadges() {
        return badgeService.getAllBadges();
    }

    // gets user badge depending on what the user has earned
    @GetMapping("/users/{userId}/badges")
    public List<Badge> getUserBadges(@PathVariable int userId) {
        return badgeService.getUserBadges(userId);
    }

    // badge id per user for notfiications
    @PostMapping("/users/{userId}/badges/{badgeId}")
    public void awardBadge(@PathVariable int userId, @PathVariable int badgeId) {
        badgeService.awardBadgeToUser(userId, badgeId);
    }
}
