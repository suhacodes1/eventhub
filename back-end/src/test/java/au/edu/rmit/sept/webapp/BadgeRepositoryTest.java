package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.models.Badge;
import au.edu.rmit.sept.webapp.repositories.BadgeRepositoryImpl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;
import java.util.List;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
// replaces DB with memory db
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
// test for badge repo impl
class BadgeRepositoryTests {

    // repo under test
    private BadgeRepositoryImpl repo;

    // datasource put
    @Autowired
    private DataSource dataSource;

    // fresh repo with datasource before each test
    @BeforeEach
    void setup() throws Exception {
        repo = new BadgeRepositoryImpl(dataSource);

        try (Connection conn = dataSource.getConnection()) {
            Statement stmt = conn.createStatement();

            // clean tables - stop foreign key errors
            stmt.execute("DELETE FROM AccountBadges");
            stmt.execute("DELETE FROM Badges");
            stmt.execute("DELETE FROM Events");
            stmt.execute("DELETE FROM UserInterests");
            stmt.execute("DELETE FROM Accounts");

            // insert badges for testing
            stmt.execute("INSERT INTO Badges (ID, Name, Description, Criteria) " +
                    "VALUES (1, 'First RSVP', 'Awarded for first RSVP', 'RSVP once')");

            stmt.execute("INSERT INTO Badges (ID, Name, Description, Criteria) " +
                    "VALUES (2, 'Frequent Attendee', 'Awarded for 5 RSVPs', 'RSVP 5 times')");

            // insert accounts that badges will be awarded to
            stmt.execute("INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active, JoinedDate) " +
                    "VALUES (1, 'Suha User1', 'suha1@example.com', 'hash', 'STUDENT', TRUE, CURRENT_TIMESTAMP)");
            stmt.execute("INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active, JoinedDate) " +
                    "VALUES (2, 'Suha User2', 'suha2@example.com', 'hash', 'STUDENT', TRUE, CURRENT_TIMESTAMP)");

            // insert badges to award
            stmt.execute("INSERT INTO Badges (ID, Name, Description, Criteria) " +
                    "VALUES (10, 'First RSVP', 'Awarded for first RSVP', 'RSVP once')");
            stmt.execute("INSERT INTO Badges (ID, Name, Description, Criteria) " +
                    "VALUES (20, 'Frequent Attendee', 'Awarded for 5 RSVPs', 'RSVP 5 times')");
        }
    }

    // test case 1: get all badges in DB
    @Test
    void getAllBadgesTest() {
        // get list of all badges
        List<Badge> badges = repo.getAllBadges();
        // list should not be null
        assertThat(badges).isNotNull();
        // even if empty = return a list
        assertThat(badges).isInstanceOf(List.class);
    }

    // test case 2: get badges for a user with no badges
    @Test
    void getBadgesForUserNoAawards() {
        // give user id that has no badges
        List<Badge> badges = repo.getBadgesForUser(999);
        // list should be returned but empty
        assertThat(badges).isNotNull();
        assertThat(badges).allMatch(b -> !b.isEarned());
    }

    // test case 3: award badge to user and check retrieval
    @Test
    void awardBadgeMarkEarned() {
        // user and badge IDs (must exist in DB after migration)
        int accountId = 1;
        int badgeId = 1;

        // award badge
        repo.awardBadge(accountId, badgeId);

        // get badges for this user
        List<Badge> badges = repo.getBadgesForUser(accountId);

        // at least one should be earned
        assertThat(badges.stream().anyMatch(Badge::isEarned)).isTrue();
    }

    // test case 4: award badge twice (should not duplicate)
    @Test
    void awardBadgeTwiceTest() {
        int accountId = 2;
        int badgeId = 1;

        // award twice
        repo.awardBadge(accountId, badgeId);
        repo.awardBadge(accountId, badgeId);

        // get badges for this user
        List<Badge> badges = repo.getBadgesForUser(accountId);

        // badge should only appear once as earned
        long earnedCount = badges.stream().filter(Badge::isEarned).count();
        assertThat(earnedCount).isLessThanOrEqualTo(1);
    }

    // test case 5: invalid user id should not crash
    @Test
    void awardBadgeNoUseError() {
        int invalidUser = 999;
        int badgeId = 1;

        assertThatThrownBy(() -> repo.awardBadge(invalidUser, badgeId))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Error awarding badge");
    }
}
