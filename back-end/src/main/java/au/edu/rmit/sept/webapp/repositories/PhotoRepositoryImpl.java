package au.edu.rmit.sept.webapp.repositories;

import java.util.*;

import au.edu.rmit.sept.webapp.models.EventPhoto;
import org.springframework.stereotype.Repository;
import org.springframework.jdbc.datasource.init.UncategorizedScriptException;

import javax.sql.DataSource;
import java.sql.*;

@Repository
public class PhotoRepositoryImpl implements PhotoRepository {
    
    private final DataSource source;

    public PhotoRepositoryImpl(DataSource source) {
        this.source = source;
    }

    // Return list of EventPhotos, containing supabase storage filepath
    @Override 
    public List<EventPhoto> findAllByEvent(Long eventID) {
        String sql = "SELECT * FROM EventPhotos WHERE EventID = ?";
        try {
            Connection conn = source.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql);
            stmt.setLong(1, eventID);
            ResultSet rs = stmt.executeQuery();

            List<EventPhoto> photos = new ArrayList<>();
            while (rs.next()) {
                photos.add(new EventPhoto(rs.getLong(1), rs.getLong(2), rs.getString(3)));
            }
            return photos;

        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error in findAll", e);
        }
    
    }

    // Add new photo into database, holding event id and filepath for supabase bucket
    @Override
    public EventPhoto create(EventPhoto photo) {
        String sql = "INSERT INTO EventPhotos (eventID, Filepath) VALUES (?, ?)";
        try  {
            Connection conn = source.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);

            stmt.setLong(1, photo.eventID());
            stmt.setString(2, photo.filepath());
            stmt.executeUpdate();

            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) {
                    return new EventPhoto(keys.getLong(1), photo.eventID(), photo.filepath());
                } else {
                    throw new SQLException("ID has not been generated");
                }
            }
        } catch (SQLException e) {
            throw new UncategorizedScriptException("Error creating Photo", e);
        }
    }

    @Override
    public void deleteByID(Long id) {
        try {
            Connection connection = this.source.getConnection();
            PreparedStatement stmt = connection.prepareStatement("DELETE FROM EventPhotos WHERE ID = ?");

            stmt.setLong(1, id);

            int row = stmt.executeUpdate();
            if(row == 0) {
                throw new SQLException("Failed to delete photo, id: " + id);
            }
        }
        catch (SQLException e) {
            throw new RuntimeException("Error in delete", e);
        }
    }     
}
