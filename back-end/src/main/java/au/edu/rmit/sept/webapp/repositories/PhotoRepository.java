package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.EventPhoto;

import java.util.List;

public interface PhotoRepository {
    List<EventPhoto> findAllByEvent(Long eventID);

    EventPhoto create(EventPhoto photo);

    void deleteByID(Long id);
        
}
