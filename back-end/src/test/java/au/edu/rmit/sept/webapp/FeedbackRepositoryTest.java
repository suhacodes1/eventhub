package au.edu.rmit.sept.webapp;

import org.h2.jdbcx.JdbcDataSource;
import org.junit.jupiter.api.*;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import au.edu.rmit.sept.webapp.models.Feedback;
import au.edu.rmit.sept.webapp.repositories.FeedbackRepositoryImpl;

import static org.assertj.core.api.Assertions.*;

class FeedbackRepositoryImplTest {

    private static DataSource dataSource;
    private FeedbackRepositoryImpl repo;

    @BeforeAll
    static void initDb() throws Exception {
        // setup datasource
        JdbcDataSource ds = new JdbcDataSource();
        ds.setURL("jdbc:h2:mem:feedbackdb;DB_CLOSE_DELAY=-1");
        ds.setUser("sa");
        ds.setPassword("");
        dataSource = ds;

        try (Connection conn = dataSource.getConnection();
                Statement st = conn.createStatement()) {
            // create tables
            st.execute("CREATE TABLE Accounts (ID BIGINT AUTO_INCREMENT PRIMARY KEY, Email VARCHAR(255))");
            st.execute("CREATE TABLE Badges (ID INT AUTO_INCREMENT PRIMARY KEY, Name VARCHAR(255))");
            st.execute(
                    "CREATE TABLE AccountBadges (AccountID BIGINT, BadgeID INT, AwardedDate TIMESTAMP, PRIMARY KEY (AccountID, BadgeID))");
            st.execute(
                    "CREATE TABLE Feedback (ID BIGINT AUTO_INCREMENT PRIMARY KEY, EventID BIGINT, AccountID BIGINT, Rating INT, Comment VARCHAR(400), CreatedTime TIMESTAMP)");

            // seed data
            st.execute("INSERT INTO Accounts (Email) VALUES ('user@test.com')");
            st.execute("INSERT INTO Badges (Name) VALUES ('Reviewer')");
        }
    }

    @BeforeEach
    void setUp() {
        // fresh repo
        repo = new FeedbackRepositoryImpl(dataSource);
    }

    // test case 1: check badge when feedback is given for first time
    @Test
    void saveFeedbackbadgeTest() {
        // save feedback
        Feedback saved = repo.save(1L, 1L, 5, "Great event");

        // check not null
        assertThat(saved.getId()).isNotNull();

        // check badge given
        try (Connection conn = dataSource.getConnection();
                Statement st = conn.createStatement();
                var rs = st.executeQuery("SELECT * FROM AccountBadges WHERE AccountID=1")) {
            assertThat(rs.next()).isTrue();
            assertThat(rs.getInt("BadgeID")).isEqualTo(1);
        } catch (Exception e) {
            fail("Badge check failed");
        }
    }

    // test case 2: find event and account id and post a comment
    @Test
    void findByEventAndAccountTestCheck() {
        // insert feedback
        Feedback f = repo.save(2L, 1L, 4, "Nice");

        // find feedback
        Optional<Feedback> found = repo.findByEventAndAccount(2L, 1L);

        // assert present
        assertThat(found).isPresent();
        assertThat(found.get().getComment()).isEqualTo("Nice");
    }

    // test case 3: checks if feedback is saved
    @Test
    void saveFeedbackTest() {
        // save with empty
        Feedback f = repo.save(5L, 1L, 5, "");

        // comment empty
        assertThat(f.getComment()).isEmpty();
    }

    // test case 4: if feedback is too long
    @Test
    void saveFeedbackTooLong() {
        // long string
        String longComment = "x".repeat(450);

        try {
            repo.save(6L, 1L, 5, longComment);
            // accept 400 chars
        } catch (Exception e) {
            // expect exception
            assertThat(e).isInstanceOf(RuntimeException.class);
        }
    }
}
