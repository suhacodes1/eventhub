package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.models.Account;
import au.edu.rmit.sept.webapp.models.enums.Role;
import au.edu.rmit.sept.webapp.repositories.AccountRepositoryImpl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;

import javax.sql.DataSource;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
// replaces db with memory db instead
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.ANY)
// test for account repo impl
class AccountRepositoryTests {
    // gets methods
    private AccountRepositoryImpl repo;
    // memory db goes into repo
    @Autowired
    private DataSource dataSource;

    // clean accountepoimpl before every test with datasource
    @BeforeEach
    void setup() {
        repo = new AccountRepositoryImpl(dataSource);
    }

    // test case 1: find id and show saved account
    @Test
    void returnSavedAccount() {
        // account info with account parameters
        Account acc = new Account(
                null,
                "Suha",
                "suha@example.com",
                "hashedpass",
                Role.STUDENT,
                true,
                LocalDateTime.now(),
                true,
                true);
        // if account is saved then find it based off its id
        Account saved = repo.save(acc);
        Account found = repo.findById(saved.id());
        // checks if the account was rlly saved in DB
        assertThat(found.id()).isNotNull();
        // makes sure the email is the same and the role is the same
        assertThat(found.email()).isEqualTo("suha@example.com");
        assertThat(found.role()).isEqualTo(Role.STUDENT);
    }

    // test case 2: when checking email, the account info should come up
    @Test
    void findByEmail_shouldReturnCorrectAccount() {
        // account info parameters
        Account acc = repo.save(new Account(
                null,
                "SuhaUser",
                "user@example.com",
                "hashedpass",
                Role.ORGANISER,
                true,
                LocalDateTime.now(),
                true,
                true));
        // finds the acc by email
        Optional<Account> found = repo.findByEmail("user@example.com");
        // if found then the name should be suhauser
        assertThat(found).isPresent();
        assertThat(found.get().name()).isEqualTo("SuhaUser");
    }

    // test case 3 : checks if email does exist
    @Test
    void existsByEmailCheck() {
        // parameters made
        repo.save(new Account(
                null,
                "Checker",
                "check@example.com",
                "hashed",
                Role.STUDENT,
                true,
                LocalDateTime.now(),
                true,
                true));
        // check info in account db
        boolean exists = repo.existsByEmail("check@example.com");
        // if exists then true
        assertThat(exists).isTrue();
    }

    // test case 4: checks if when the admin deactivated acc csn the update to
    // active be made
    @Test
    void updateActiveStatusCheck() {
        // parameters made
        Account acc = repo.save(new Account(
                null,
                "InactiveUser",
                "inactive@example.com",
                "hashed",
                Role.STUDENT,
                false,
                LocalDateTime.now(),
                true,
                true));
        // update status
        Account updated = repo.updateActiveStatus(acc.id(), true);
        // check if updated
        assertThat(updated.active()).isTrue();
    }

    // test case 5: should find all accounts - test findAll function
    @Test
    void findAllTest() {
        repo.save(new Account(null, "AB", "ab@example.com", "hashab", Role.STUDENT, true, LocalDateTime.now(), true, true));
        repo.save(new Account(null, "BA", "ba@example.com", "hashba", Role.ORGANISER, true, LocalDateTime.now(), true, true));

        List<Account> accounts = repo.findAll();

        assertThat(accounts).isNotEmpty();
        assertThat(accounts.size()).isGreaterThanOrEqualTo(2);
    }

    // test case 6: checks if email exists in db
    @Test
    void findByEmailErrorCheck() {
        Optional<Account> found = repo.findByEmail("doesnotexist1233@example.com");
        assertThat(found).isEmpty();
    }

    // test case 7: if email is not found in DB
    @Test
    void existsByEmailErrorCheck() {
        boolean exists = repo.existsByEmail("missing1233@example.com");
        assertThat(exists).isFalse();
    }

    // test case 8: check id and throw error
    @Test
    void findByIdErrorTest() {
        assertThatThrownBy(() -> repo.findById(99999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Account not found with ID");
    }

    // test case 9: special characters in email should be saved
    @Test
    void saveTest() {
        Account acc = new Account(
                null,
                "EdgeUser",
                "test_@example.com",
                "hash",
                Role.STUDENT,
                true,
                LocalDateTime.now(),
                true,
                true);

        Account saved = repo.save(acc);
        assertThat(saved.email()).isEqualTo("test_@example.com");
    }

    // test case 10: fail when name is too long
    @Test
    void saveTestNameLong() {
        String tooLongName = "T".repeat(255);
        Account acc = new Account(null, tooLongName, "fail@example.com", "hash",
                Role.STUDENT, true, LocalDateTime.now(), true, true);
        assertThatThrownBy(() -> repo.save(acc))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Error saving account");
    }
}
