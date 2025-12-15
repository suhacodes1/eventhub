package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Report;

import java.util.List;

public interface ReportRepository {
    List<Report> findAll();

    public List<Report> findByEventId(Long eventId);

    Report save(Report report);

    Report findByEventIdAndUserId(Long eventId, Long userId);

}
