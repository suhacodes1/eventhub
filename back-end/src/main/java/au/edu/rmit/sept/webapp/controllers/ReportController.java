package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.services.ReportService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;
import au.edu.rmit.sept.webapp.models.Report;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
    private final ReportService service;

    public ReportController(ReportService service) {
        this.service = service;
    }

    @GetMapping("/admin")
    public ResponseEntity<List<Report>> getAllReports() {
        return ResponseEntity.ok(service.getAllReports());
    }

    @GetMapping("/admin/{eventId}")
    public ResponseEntity<?> getReportByEventId(@PathVariable Long eventId) {
        List<Report> reports = service.getReportByEventId(eventId);

        if (reports == null || reports.isEmpty()) {
            return ResponseEntity.status(404).build();
        }

        return ResponseEntity.ok(reports);
    }

    @PostMapping("")
    public ResponseEntity<?> createReport(@RequestBody Report report) {
        try {
            return ResponseEntity.ok(service.createReport(report));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("You already reported this event");
        }
    }
}
