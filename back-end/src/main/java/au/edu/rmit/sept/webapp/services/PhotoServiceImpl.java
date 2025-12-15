package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.EventPhoto;
import au.edu.rmit.sept.webapp.repositories.PhotoRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PhotoServiceImpl implements PhotoService {
    
    private final PhotoRepository repo;

    public PhotoServiceImpl(PhotoRepository repo) {
        this.repo = repo;
    }

    // gets all photos for an event
    @Override
    public List<EventPhoto> GetAllPhotosByEvent(Long eventID) {
        return repo.findAllByEvent(eventID);
    }

    // creates photo for event
    @Override
    public EventPhoto addPhoto(EventPhoto photo) {
        return repo.create(photo);
    }

    // Deletes photo 
    @Override
    public void deletePhoto(Long id) {
        repo.deleteByID(id);
    }

    
}
