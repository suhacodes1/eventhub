package au.edu.rmit.sept.webapp.models;

import au.edu.rmit.sept.webapp.models.enums.Role;
import java.time.LocalDateTime;

public record Account(
                Long id,
                String name,
                String email,
                String passwordHash,
                Role role,
                boolean active,
                LocalDateTime joinedDate,
                boolean notificationsEnabled,
                boolean emailNotificationsEnabled) {
}
