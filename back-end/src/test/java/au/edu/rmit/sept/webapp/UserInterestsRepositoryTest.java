package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.models.UserInterest;
import au.edu.rmit.sept.webapp.repositories.UserInterestRepositoryImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
class UserInterestRepositoryTests {

    @Autowired
    private DataSource dataSource;

    private UserInterestRepositoryImpl repo;

    @BeforeEach
    void setup() throws Exception {
        repo = new UserInterestRepositoryImpl(dataSource);

        try (Connection conn = dataSource.getConnection()) {
            Statement stmt = conn.createStatement();

            // clean up in order
            stmt.execute("DELETE FROM UserInterests");
            stmt.execute("DELETE FROM Events");
            stmt.execute("DELETE FROM Interests");
            stmt.execute("DELETE FROM Accounts");

            stmt.execute("""
                        INSERT INTO Accounts (ID, Name, Email, PasswordHash, Role, Active, JoinedDate)
                        VALUES (1, 'Suha', 'suha@example.com', 'hash', 'STUDENT', TRUE, CURRENT_TIMESTAMP)
                    """);

            stmt.execute("""
                        INSERT INTO Interests (ID, Name)
                        VALUES (10, 'Sports')
                    """);
            stmt.execute("""
                        INSERT INTO Interests (ID, Name)
                        VALUES (20, 'Music')
                    """);

            stmt.execute("INSERT INTO UserInterests (accountID, interestID) VALUES (1, 10)");
            stmt.execute("INSERT INTO UserInterests (accountID, interestID) VALUES (1, 20)");
        }
    }

    // Test 1: findByAccountId returns interests for an existing account
    @Test
    void findByAccountIddNumberOfInterestsTests() {
        List<UserInterest> interests = repo.findByAccountId(1L);

        assertThat(interests).isNotNull();
        assertThat(interests.size()).isEqualTo(2);
    }

    // Test 2: deleteByAccountId removes interests for the user
    @Test
    void deleteByAccountIdRemovesAllInterestsTest() {
        // delete user 1's interests
        repo.deleteByAccountId(1L);

        // return empty list
        List<UserInterest> interests = repo.findByAccountId(1L);
        assertThat(interests).isEmpty();
    }
}
