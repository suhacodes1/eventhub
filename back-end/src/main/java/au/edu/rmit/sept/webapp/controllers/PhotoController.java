package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.services.PhotoService;
import au.edu.rmit.sept.webapp.models.EventPhoto;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.*;

// endpoint for Photos 
@RestController
@RequestMapping("/api/photos")
public class PhotoController {

    private final PhotoService service;

    public PhotoController(PhotoService service) {
        this.service = service;
    }

    @GetMapping("/{eventID}")
    public ResponseEntity<?> GetAllPhotosByEvent(@PathVariable Long eventID) {
        return ResponseEntity.ok(service.GetAllPhotosByEvent(eventID));
    }
    
    @PostMapping("")
    public ResponseEntity<EventPhoto> addPhoto(@RequestBody EventPhoto photo) {
        return ResponseEntity.ok(service.addPhoto(photo));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        this.service.deletePhoto(id);
        return ResponseEntity.ok("Photo deleted");
    }       
}