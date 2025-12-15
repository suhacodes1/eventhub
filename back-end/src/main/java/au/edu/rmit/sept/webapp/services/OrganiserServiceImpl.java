package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.Feedback;
import au.edu.rmit.sept.webapp.models.Tag;
import au.edu.rmit.sept.webapp.dtos.AllEventDetails;
import au.edu.rmit.sept.webapp.dtos.RSVPTally;
import au.edu.rmit.sept.webapp.repositories.RSVPRepository;
import au.edu.rmit.sept.webapp.repositories.EventRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.Optional;

@Service
public class OrganiserServiceImpl implements OrganiserService {

    private final EventRepository eventRepo;
    private final RSVPRepository rsvpRepo;

    public OrganiserServiceImpl(EventRepository eventRepo, RSVPRepository rsvpRepo) {
        this.eventRepo = eventRepo;
        this.rsvpRepo = rsvpRepo;
    }


    //TODO: Get feedback as well

    @Override
    public List<AllEventDetails> getAllByOrganiserID(Long id) {
        List<AllEventDetails> eventList = new ArrayList<>();

        List<Event> events = eventRepo.findAllByOrganiserID(id);
        
        for(int i = 0; i < events.size(); i++) {
            Event event = events.get(i);
            RSVPTally tally = rsvpRepo.getRSVPTallyPerEvent(event.id()).orElse(new RSVPTally(event.id(), 0, 0));
            eventList.add(new AllEventDetails(event, tally));

        }

        return eventList;
    }

    public Event updateEvent(Event event) {
    return null;
    }
    
}
