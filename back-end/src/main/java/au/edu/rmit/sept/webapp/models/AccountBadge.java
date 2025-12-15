package au.edu.rmit.sept.webapp.models;

import java.time.LocalDateTime;

public record AccountBadge(Long accountID, Long badgeID, LocalDateTime awardedDate){}