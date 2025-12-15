package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.models.Report;
import au.edu.rmit.sept.webapp.repositories.ReportRepositoryImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

import javax.sql.DataSource;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
class ReportRepositoryTests {

    @Autowired
    private DataSource dataSource;

    @Autowired
    private JdbcTemplate jdbc;

    private ReportRepositoryImpl repo;

    @BeforeEach
    void setup() {
        // Initialize repository
        repo = new ReportRepositoryImpl(dataSource);

        // Clean old data
        jdbc.execute("DELETE FROM ReportedEvents");
        jdbc.execute("DELETE FROM Events");
        jdbc.execute("DELETE FROM UserInterests");
        jdbc.execute("DELETE FROM Accounts");

        // Insert required foreign key data
        jdbc.update(
                "INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active) VALUES (1, 'Ben', 'ben@test.com', 'hash', 'STUDENT', TRUE)");
        jdbc.update(
                "INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active) VALUES (2, 'Suha', 'suha@test.com', 'hash', 'STUDENT', TRUE)");

        jdbc.update(
                "INSERT INTO Events (ID, CreatedBy, Title, Description, Status) VALUES (9, 1, 'Test Event 1', 'Description', 'UPCOMING')");
        jdbc.update(
                "INSERT INTO Events (ID, CreatedBy, Title, Description, Status) VALUES (10, 2, 'Test Event 2', 'Description', 'UPCOMING')");
    }

    // Test 1: Verify that a new report can be successfully saved
    @Test
    void saveReport_successfully() {
        Report report = new Report(9L, 1L, "Spam content", LocalDateTime.now());
        Report saved = repo.save(report);

        assertThat(saved).isNotNull();
        assertThat(saved.eventID()).isEqualTo(9L);
        assertThat(saved.reportedBy()).isEqualTo(1L);
        assertThat(saved.reason()).isEqualTo("Spam content");
    }

    // Test 2: Reports for a specific event
    @Test
    void findById_returnsReportsForEvent() {
        repo.save(new Report(10L, 2L, "Inappropriate", LocalDateTime.now()));

        List<Report> reports = repo.findByEventId(10L);

        assertThat(reports).isNotEmpty();
        assertThat(reports.get(0).reason()).isEqualTo("Inappropriate");
    }

    // Test 3: No reports for an event
    @Test
    void findById_returnsEmptyListWhenNoReports() {
        List<Report> reports = repo.findByEventId(99L);
        assertThat(reports).isEmpty();
    }

    // Test 4: Show all reports
    @Test
    void findAll_returnsAllReports() {
        repo.save(new Report(9L, 1L, "Offensive", LocalDateTime.now()));
        repo.save(new Report(10L, 2L, "Spam", LocalDateTime.now()));

        List<Report> reports = repo.findAll();

        assertThat(reports).hasSizeGreaterThanOrEqualTo(2);
        assertThat(reports).extracting(Report::reason)
                .contains("Offensive", "Spam");
    }
}
