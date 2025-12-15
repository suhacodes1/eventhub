package au.edu.rmit.sept.webapp.dtos;

import au.edu.rmit.sept.webapp.models.Feedback;
import au.edu.rmit.sept.webapp.models.Event;

public record AllEventDetails(
    Event event,
    RSVPTally rsvps
    // Feedback feedback
) {}
