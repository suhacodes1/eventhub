package au.edu.rmit.sept.webapp.models;

import java.time.LocalDateTime;

public record CheckIn(
        Long id,
        Long rsvpID,
        LocalDateTime checkInTime) {
}
