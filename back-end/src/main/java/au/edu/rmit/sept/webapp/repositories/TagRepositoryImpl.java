package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Tag;
import org.springframework.stereotype.Repository;
import org.springframework.jdbc.datasource.init.UncategorizedScriptException;

import javax.sql.DataSource;
import java.sql.*;
import java.util.*;

@Repository
public class TagRepositoryImpl implements TagRepository {

    private final DataSource source;

    public TagRepositoryImpl(DataSource source) {
        this.source = source;
    }

    // create tag
    @Override
    public Tag create(String name) {
        String sql = "INSERT INTO Tags (Name) VALUES (?)";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            stmt.setString(1, name);
            stmt.executeUpdate();

            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) {
                    return new Tag(keys.getLong(1), name);
                } else {
                    throw new SQLException("ID has not been generated");
                }
            }
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error creating tag", e);
        }
    }

    // get all tags
    @Override
    public List<Tag> findAll() {
        String sql = "SELECT * FROM Tags";
        try (Connection conn = source.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql);
                ResultSet rs = stmt.executeQuery()) {

            List<Tag> tags = new ArrayList<>();
            while (rs.next()) {
                tags.add(new Tag(rs.getLong("ID"), rs.getString("Name")));
            }
            return tags;

        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error in findAll", e);
        }
    }
}
