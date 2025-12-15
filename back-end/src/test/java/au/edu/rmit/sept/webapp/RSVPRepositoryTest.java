package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.models.enums.RSVPStatus;
import au.edu.rmit.sept.webapp.models.RSVP;
import au.edu.rmit.sept.webapp.dtos.RSVPTally;
import au.edu.rmit.sept.webapp.repositories.RSVPRepositoryImpl;
import java.sql.Connection;
import java.sql.Statement;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;

import javax.sql.DataSource;
import java.util.*;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
// replaces DB with in-memory H2 for tests
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
// test class for RSVPRepositoryImpl
class RSVPRepositoryTests {

    private RSVPRepositoryImpl repo;

    @Autowired
    private DataSource dataSource;

    // fresh repo with datasource before every test
    @BeforeEach
    void setup() throws Exception {
        repo = new RSVPRepositoryImpl(dataSource);

        try (Connection conn = dataSource.getConnection()) {
            Statement stmt = conn.createStatement();

            // clean tables - stop foreign key errors
            stmt.execute("DELETE FROM RSVPs");
            stmt.execute("DELETE FROM UserInterests");
            stmt.execute("DELETE FROM Events");
            stmt.execute("DELETE FROM Accounts");

            // insert accounts
            stmt.execute("INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active, JoinedDate) " +
                    "VALUES (100, 'Suha User', 'suha@example.com', 'hash', 'STUDENT', TRUE, CURRENT_TIMESTAMP)");
            stmt.execute("INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active, JoinedDate) " +
                    "VALUES (101, 'Suha1 Test', 'suha1@example.com', 'hash', 'STUDENT', TRUE, CURRENT_TIMESTAMP)");
            stmt.execute("INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active, JoinedDate) " +
                    "VALUES (102, 'Suha2 Test', 'suha2@example.com', 'hash', 'STUDENT', TRUE, CURRENT_TIMESTAMP)");
            stmt.execute("INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active, JoinedDate) " +
                    "VALUES (200, 'Suha3 Test', 'suha3@example.com', 'hash', 'STUDENT', TRUE, CURRENT_TIMESTAMP)");
            stmt.execute("INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active, JoinedDate) " +
                    "VALUES (300, 'Suha4 Test', 'suha4@example.com', 'hash', 'STUDENT', TRUE, CURRENT_TIMESTAMP)");

            // insert events
            stmt.execute("INSERT INTO Events (ID, Title, Description, StartTime, EndTime, Location, CreatedBy) " +
                    "VALUES (1, 'Test Event 1', 'Desc', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'Loc', 100)");
            stmt.execute("INSERT INTO Events (ID, Title, Description, StartTime, EndTime, Location, CreatedBy) " +
                    "VALUES (2, 'Test Event 2', 'Desc', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'Loc', 100)");
            stmt.execute("INSERT INTO Events (ID, Title, Description, StartTime, EndTime, Location, CreatedBy) " +
                    "VALUES (3, 'Test Event 3', 'Desc', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'Loc', 100)");
            stmt.execute("INSERT INTO Events (ID, Title, Description, StartTime, EndTime, Location, CreatedBy) " +
                    "VALUES (4, 'Test Event 4', 'Desc', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'Loc', 100)");
            stmt.execute("INSERT INTO Events (ID, Title, Description, StartTime, EndTime, Location, CreatedBy) " +
                    "VALUES (5, 'Test Event 5', 'Desc', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'Loc', 100)");
        }
    }

    // test case 1 : save RSVP and fetch it by account
    @Test
    void saveRSVP() {
        RSVP saved = repo.save(1L, 100L, RSVPStatus.GOING, "qr123");

        // findByAccountId returns a List<RSVP>, not an Optional
        List<RSVP> found = repo.findByAccountId(100L);

        // check list is not empty
        assertThat(found).isNotEmpty();

        // grab the first RSVP from the list
        RSVP result = found.get(0);

        // assert its fields
        assertThat(result.getStatus()).isEqualTo(RSVPStatus.GOING);
        assertThat(result.getQrCodeToken()).isEqualTo("qr123");
    }

    // test case 2: tally counts correct going/cancelled (organiser method)
    @Test
    void tallyCounts() {
        // 1 going person and 1 has cancelled
        repo.save(2L, 101L, RSVPStatus.GOING, "qrMS");
        repo.save(2L, 102L, RSVPStatus.CANCELLED, "qrSM");

        Optional<RSVPTally> tally = repo.getRSVPTallyPerEvent(2L);
        assertThat(tally).isPresent();
        RSVPTally result = tally.get();

        // record 1 going and one cancelled
        assertThat(result.going()).isEqualTo(1);
        assertThat(result.cancelled()).isEqualTo(1);
    }

    // test case 3: delete RSVP should remove entry
    @Test
    void deleteRSVPTest() {
        repo.save(3L, 200L, RSVPStatus.GOING, "qrDel");
        repo.delete(3L, 200L);

        Optional<RSVP> found = repo.findByEventAndAccount(3L, 200L);
        assertThat(found).isEmpty();
    }

    // test case 4: findByEventAndAccount returns empty for missing
    @Test
    void findByEventAndAccountEmpyTest() {
        Optional<RSVP> found = repo.findByEventAndAccount(88L, 888L);
        assertThat(found).isEmpty();
    }

    // test case 5 : returns 0 for missing account
    @Test
    void countByAccountZeroTest() {
        int count = repo.countByAccountId(9999L);
        assertThat(count).isEqualTo(0);
    }

    // test case 6 : save should update status if RSVP exists
    @Test
    void saveDuplicateRSVP() {
        repo.save(4L, 300L, RSVPStatus.GOING, "qrOld");
        repo.save(4L, 300L, RSVPStatus.CANCELLED, "qrNew");

        Optional<RSVP> found = repo.findByEventAndAccount(4L, 300L);
        assertThat(found).isPresent();
        RSVP rsvp = found.get();
        assertThat(rsvp.getQrCodeToken()).isEqualTo("qrNew");
        assertThat(rsvp.getStatus()).isEqualTo(RSVPStatus.CANCELLED);
    }

    // test case 7: findAttendeesByEventId should include account info join
    @Test
    void findAttendeesByEventIdTest() {
        repo.save(5L, 100L, RSVPStatus.GOING, "qrAttendee");
        List<Map<String, Object>> attendees = repo.findAttendeesByEventId(5L);
        assertThat(attendees).isNotEmpty();
    }
}
