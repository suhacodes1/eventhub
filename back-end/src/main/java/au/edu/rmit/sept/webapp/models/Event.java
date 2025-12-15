package au.edu.rmit.sept.webapp.models;

import au.edu.rmit.sept.webapp.models.enums.EventStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record Event(
        Long id,
        Long createdBy,
        String title,
        String description,
        EventStatus status,
        LocalDateTime startTime,
        LocalDateTime endTime,
        LocalDateTime createdTime,
        String location,
        String roomDetails,
        Integer capacity,
        BigDecimal price,
        List<String> tags,
        String organiserName) {
}
