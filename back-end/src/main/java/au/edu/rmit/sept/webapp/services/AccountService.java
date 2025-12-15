package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Account;

import java.util.Optional;
import java.util.List;

public interface AccountService {
    // creates accounts
    Account create(String name, String email, String password, String role);

    // finds email
    Optional<Account> findByEmail(String email);

    // checks if email exists
    boolean existsByEmail(String email);

    // updates if status is active
    Account updateActiveStatus(Long id, boolean active);

    // gets all accounts
    List<Account> getAllAccounts();

    Account findById(Long id);

    Account updateNotificationsEnabled(Long id, boolean notificationsEnabled);

    Account updateEmailNotificationsEnabled(Long id, boolean emailNotificationsEnabled);
}
