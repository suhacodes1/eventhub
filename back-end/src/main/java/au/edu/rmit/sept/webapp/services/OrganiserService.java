package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.Feedback;
import au.edu.rmit.sept.webapp.models.Tag;
import au.edu.rmit.sept.webapp.dtos.AllEventDetails;

import java.util.*;

public interface OrganiserService {
    // gets event details based off of organiser id
    List<AllEventDetails> getAllByOrganiserID(Long id);

    Event updateEvent(Event event);
}
