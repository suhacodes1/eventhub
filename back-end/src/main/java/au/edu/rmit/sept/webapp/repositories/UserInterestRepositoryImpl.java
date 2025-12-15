package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.UserInterest;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

@Repository
public class UserInterestRepositoryImpl implements UserInterestRepository {

    private final DataSource source;

    public UserInterestRepositoryImpl(DataSource source) {
        this.source = source;
    }

    @Override
    public List<UserInterest> findByAccountId(Long accountId) {
        List<UserInterest> interests = new ArrayList<>();
        String sql = """
                SELECT accountID, interestID
                FROM UserInterests
                WHERE accountID = ?
                """;
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, accountId);
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    interests.add(new UserInterest(
                            rs.getLong("accountID"),
                            rs.getLong("interestID")));
                }
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching user interests", e);
        }
        return interests;
    }

    @Override
    public void deleteByAccountId(Long accountId) {
        String sql = "DELETE FROM UserInterests WHERE accountID = ?";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, accountId);
            stmt.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException("Error deleting user interests", e);
        }
    }

    @Override
    public void save(Long accountId, Long interestId) {
        String sql = "INSERT INTO UserInterests (accountID, interestID) VALUES (?, ?)";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, accountId);
            stmt.setLong(2, interestId);
            stmt.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException("Error saving user interest", e);
        }
    }
}
