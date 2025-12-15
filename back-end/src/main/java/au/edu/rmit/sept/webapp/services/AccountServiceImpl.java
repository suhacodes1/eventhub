package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Account;
import au.edu.rmit.sept.webapp.models.enums.Role;
import au.edu.rmit.sept.webapp.repositories.AccountRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.List;

@Service
public class AccountServiceImpl implements AccountService {

    private final AccountRepository repo;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AccountServiceImpl(AccountRepository repo) {
        this.repo = repo;
    }

    // create account
    @Override
    public Account create(String name, String email, String password, String role) {
        String hashed = passwordEncoder.encode(password);

        Account account = new Account(
                null,
                name,
                email,
                hashed,
                Role.valueOf(role.toUpperCase()),
                true,
                LocalDateTime.now(),
                true,
                true);

        return repo.save(account);
    }

    // finds the email
    @Override
    public Optional<Account> findByEmail(String email) {
        return repo.findByEmail(email);
    }

    // checks if email exists
    @Override
    public boolean existsByEmail(String email) {
        return repo.existsByEmail(email);
    }

    // updates if active
    @Override
    public Account updateActiveStatus(Long id, boolean active) {
        return repo.updateActiveStatus(id, active);
    }

    // gets all accounts
    @Override
    public List<Account> getAllAccounts() {
        return repo.findAll();
    }

    // gets account by id
    @Override
    public Account findById(Long id) {
        return repo.findById(id);
    }

    @Override
    public Account updateNotificationsEnabled(Long id, boolean notificationsEnabled) {
        return repo.updateNotificationsEnabled(id, notificationsEnabled);
    }

    @Override
    public Account updateEmailNotificationsEnabled(Long id, boolean emailNotificationsEnabled) {
        return repo.updateEmailNotificationsEnabled(id, emailNotificationsEnabled);
    }

}
