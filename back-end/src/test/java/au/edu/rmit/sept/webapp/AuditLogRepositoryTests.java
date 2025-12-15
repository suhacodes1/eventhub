package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.models.AuditLog;
import au.edu.rmit.sept.webapp.repositories.AuditLogRepository;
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
class AuditLogRepositoryTests {

    @Autowired
    private DataSource dataSource;

    private AuditLogRepository repo;

    @BeforeEach
    void setup() {
        repo = new AuditLogRepository(new JdbcTemplate(dataSource));
    }

    @Test
    void saveLogSuccessfully() {
        AuditLog log = new AuditLog(
                null,
                "CREATE_REPORT",
                "Report",
                10L,
                "user@test.com",
                LocalDateTime.now(),
                "Report created successfully"
        );

        repo.save(log);
        List<AuditLog> logs = repo.findAll();

        assertThat(logs).isNotEmpty();
        assertThat(logs.get(0).action()).isEqualTo("CREATE_REPORT");
        assertThat(logs.get(0).entity()).isEqualTo("Report");
    }



    @Test
    void findReportsForSpecificEvent() {
        AuditLog log1 = new AuditLog(null, "REPORT_EVENT", "Event", 101L,
                "student@test.com", LocalDateTime.now(), "Spam report");
        AuditLog log2 = new AuditLog(null, "REPORT_EVENT", "Event", 102L,
                "student2@test.com", LocalDateTime.now(), "Abuse report");

        repo.save(log1);
        repo.save(log2);

        List<AuditLog> logs = repo.findAll()
                .stream()
                .filter(log -> log.entityId() == 101L)
                .toList();

        assertThat(logs).hasSize(1);
        assertThat(logs.get(0).details()).contains("Spam report");
    }

    @Test
    void noReportsForEvent() {
        List<AuditLog> logs = repo.findAll()
                .stream()
                .filter(log -> log.entityId() == 999L) // no such event
                .toList();

        assertThat(logs).isEmpty();
    }

}
