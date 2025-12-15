package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Report;

import java.util.List;

public interface ReportService {
    List<Report> getAllReports();

    List<Report> getReportByEventId(Long eventId);

    Report createReport(Report report);

}
