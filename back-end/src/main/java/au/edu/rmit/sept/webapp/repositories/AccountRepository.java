package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Account;

import java.util.List;
import java.util.Optional;

public interface AccountRepository {
    // finds account by email
    Optional<Account> findByEmail(String email);

    // checks if email is already there
    boolean existsByEmail(String email);

    // saves the account
    Account save(Account account);

    Account updateActiveStatus(Long id, boolean active);

    Account findById(Long id);

    List<Account> findAll();

    Account updateNotificationsEnabled(Long id, boolean notificationsEnabled);

    Account updateEmailNotificationsEnabled(Long id, boolean emailNotificationsEnabled);
}
