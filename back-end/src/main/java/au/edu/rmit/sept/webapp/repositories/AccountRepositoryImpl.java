package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Account;
import au.edu.rmit.sept.webapp.models.enums.Role;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.util.ArrayList;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.List;

@Repository
public class AccountRepositoryImpl implements AccountRepository {

    private final DataSource source;

    public AccountRepositoryImpl(DataSource source) {
        this.source = source;
    }

    // finds the email and returns the account info
    @Override
    public Optional<Account> findByEmail(String email) {
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(
                        "SELECT * FROM Accounts WHERE Email = ?")) {
            stmt.setString(1, email);
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {
                return Optional.of(mapRow(rs));
            }
            return Optional.empty();
        } catch (SQLException e) {
            throw new RuntimeException("Error finding account by email", e);
        }
    }

    // checks if the email exits
    @Override
    public boolean existsByEmail(String email) {
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(
                        "SELECT COUNT(*) FROM Accounts WHERE Email = ?")) {
            stmt.setString(1, email);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return rs.getInt(1) > 0;
            }
            return false;
        } catch (SQLException e) {
            throw new RuntimeException("Error checking if email exists", e);
        }
    }

    // saves the new account (sign up)
    @Override
    public Account save(Account account) {
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(
                        "INSERT INTO Accounts (Name, Email, PasswordHash, Role, Active, JoinedDate) " +
                                "VALUES (?, ?, ?, ?, ?, ?)",
                        Statement.RETURN_GENERATED_KEYS)) {

            stmt.setString(1, account.name());
            stmt.setString(2, account.email());
            stmt.setString(3, account.passwordHash());
            stmt.setString(4, account.role().name());
            stmt.setBoolean(5, account.active());
            stmt.setTimestamp(6, Timestamp.valueOf(account.joinedDate()));

            stmt.executeUpdate();

            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) {
                    Long id = keys.getLong(1);
                    return new Account(
                            id,
                            account.name(),
                            account.email(),
                            account.passwordHash(),
                            account.role(),
                            account.active(),
                            account.joinedDate(),
                            true,
                            true);
                } else {
                    throw new SQLException("Failed to retrieve generated ID for Account");
                }
            }

        } catch (SQLException e) {
            throw new RuntimeException("Error saving account", e);
        }
    }

    @Override
    public Account updateActiveStatus(Long id, boolean active) {
        String sql = "UPDATE Accounts SET Active = ? WHERE ID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setBoolean(1, active);
            stmt.setLong(2, id);
            stmt.executeUpdate();
            Optional<Account> optionalAccount = Optional.ofNullable(findById(id));
            return optionalAccount.orElseThrow(() -> new SQLException("Account not found after update"));
        } catch (SQLException e) {
            throw new RuntimeException("Error updating account active status", e);
        }
    }

    @Override
    public Account findById(Long id) {
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(
                        "SELECT * FROM Accounts WHERE ID = ?")) {
            stmt.setLong(1, id);
            ResultSet rs = stmt.executeQuery();
            if (rs.next()) {
                return mapRow(rs);
            }
            throw new RuntimeException("Account not found with ID: " + id);
        } catch (SQLException e) {
            throw new RuntimeException("Error finding account by ID", e);
        }
    }

    // helper method - retrieves account info
    private Account mapRow(ResultSet rs) throws SQLException {
        return new Account(
                rs.getLong("ID"),
                rs.getString("Name"),
                rs.getString("Email"),
                rs.getString("PasswordHash"),
                Role.valueOf(rs.getString("Role").toUpperCase()),
                rs.getBoolean("Active"),
                rs.getTimestamp("JoinedDate").toLocalDateTime(),
                rs.getBoolean("notifications_enabled"),
                rs.getBoolean("email_notifications_enabled"));
    }

    @Override
    public List<Account> findAll() {
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement("SELECT * FROM Accounts")) {
            ResultSet rs = stmt.executeQuery();
            List<Account> accounts = new ArrayList<>();
            while (rs.next()) {
                accounts.add(mapRow(rs));
            }
            return accounts;
        } catch (SQLException e) {
            throw new RuntimeException("Error finding all accounts", e);
        }
    }

    @Override
    public Account updateNotificationsEnabled(Long id, boolean notificationsEnabled) {
        String sql = "UPDATE Accounts SET notifications_enabled = ? WHERE ID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setBoolean(1, notificationsEnabled);
            stmt.setLong(2, id);
            stmt.executeUpdate();
            return findById(id);
        } catch (SQLException e) {
            throw new RuntimeException("Error updating account notifications enabled", e);
        }
    }

    @Override
    public Account updateEmailNotificationsEnabled(Long id, boolean emailNotificationsEnabled) {
        String sql = "UPDATE Accounts SET email_notifications_enabled = ? WHERE ID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setBoolean(1, emailNotificationsEnabled);
            stmt.setLong(2, id);
            stmt.executeUpdate();
            return findById(id);
        } catch (SQLException e) {
            throw new RuntimeException("Error updating account email notifications enabled", e);
        }
    }
}
