package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.EventPhoto;

import java.util.List;

public interface PhotoService {

    List<EventPhoto> GetAllPhotosByEvent(Long eventID);

    EventPhoto addPhoto(EventPhoto photo);

    void deletePhoto(Long id);
}
