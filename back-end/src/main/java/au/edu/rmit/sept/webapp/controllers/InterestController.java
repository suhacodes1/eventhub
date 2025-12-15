package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.repositories.InterestRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interests")
public class InterestController {

    private final InterestRepository interestRepository;

    public InterestController(InterestRepository interestRepository) {
        this.interestRepository = interestRepository;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllInterests() {
        return ResponseEntity.ok(interestRepository.findAll());
    }
}
