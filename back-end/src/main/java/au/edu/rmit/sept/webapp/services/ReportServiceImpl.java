package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Report;
import au.edu.rmit.sept.webapp.repositories.ReportRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReportServiceImpl implements ReportService {

    private final ReportRepository repo;

    public ReportServiceImpl(ReportRepository repo) {
        this.repo = repo;
    }

    @Override
    public List<Report> getAllReports() {
        return repo.findAll();
    }

    @Override
    public List<Report> getReportByEventId(Long eventId) {
        return repo.findByEventId(eventId);
    }

    @Override
    public Report createReport(Report report) {
        Report existingReport = repo.findByEventIdAndUserId(report.eventID(), report.reportedBy());
        if (existingReport != null) {
            throw new IllegalArgumentException("User has already reported this event");
        }
        return repo.save(report);
    }
}
