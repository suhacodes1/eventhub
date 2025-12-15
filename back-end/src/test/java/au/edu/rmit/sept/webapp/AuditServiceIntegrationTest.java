package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.models.AuditLog;
import au.edu.rmit.sept.webapp.services.AuditService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class AuditServiceIntegrationTest {

    @Autowired
    private AuditService auditService;

    @Test
    void logActionAndRetrieve() {
        auditService.log("DEACTIVATE_ACCOUNT", "Account", 1L, "admin@test.com", "Account deactivated");

        List<AuditLog> logs = auditService.getLogs();

        assertEquals(1, logs.size());
        assertEquals("DEACTIVATE_ACCOUNT", logs.get(0).action());
        assertEquals("Account", logs.get(0).entity());
        assertEquals("admin@test.com", logs.get(0).userEmail());
    }

    @Test
    void getLogsEmptyWhenNoEntries() {
        List<AuditLog> logs = auditService.getLogs();
        assertTrue(logs.isEmpty());
    }
}
