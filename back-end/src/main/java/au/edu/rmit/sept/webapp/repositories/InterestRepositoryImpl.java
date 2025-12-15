package au.edu.rmit.sept.webapp.repositories;

import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class InterestRepositoryImpl implements InterestRepository {

    private final DataSource source;

    public InterestRepositoryImpl(DataSource source) {
        this.source = source;
    }

    @Override
    public List<Map<String, Object>> findAll() {
        List<Map<String, Object>> result = new ArrayList<>();
        String sql = "SELECT id, name FROM Interests ORDER BY name";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql);
                ResultSet rs = stmt.executeQuery()) {

            while (rs.next()) {
                Map<String, Object> row = new HashMap<>();
                row.put("id", rs.getLong("id"));
                row.put("name", rs.getString("name"));
                result.add(row);
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching interests", e);
        }
        return result;
    }
}
