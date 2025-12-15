package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.services.TagService;
import au.edu.rmit.sept.webapp.models.Tag;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import javax.sql.DataSource;

import java.sql.*;
import java.util.*;

// endpoint for tags 
@RestController
@RequestMapping("/api/tags")
public class TagController {

    private final TagService service;

    public TagController(TagService service) {
        this.service = service;
    }

    @GetMapping("")
    public ResponseEntity<?> GetAllTags() {
        return ResponseEntity.ok(service.getAllTags());
    }

}