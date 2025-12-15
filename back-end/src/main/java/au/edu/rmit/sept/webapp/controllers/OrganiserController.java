package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.services.OrganiserService;
import au.edu.rmit.sept.webapp.models.Event;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import javax.sql.DataSource;
import javax.swing.text.html.HTML.Tag;

import java.sql.*;
import java.util.*;

// endpoint for organisers 
@RestController
@RequestMapping("/api/organisers")
public class OrganiserController {

    private final OrganiserService service;

    public OrganiserController(OrganiserService service) {
        this.service = service;
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getEventByOrganiserId(@PathVariable Long id) {
        return ResponseEntity.ok(service.getAllByOrganiserID(id));
    }
    
}