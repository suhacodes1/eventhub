package au.edu.rmit.sept.webapp.models;

import java.time.LocalDateTime;

public record Notification(
        Long id,
        Long accountId,
        String type,
        String title,
        String body,
        Long eventId,
        boolean read,
        LocalDateTime createdTime) {
}
