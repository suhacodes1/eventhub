package au.edu.rmit.sept.webapp;

import java.util.List;

import javax.sql.DataSource;
import au.edu.rmit.sept.webapp.repositories.PhotoRepositoryImpl;
import au.edu.rmit.sept.webapp.repositories.EventRepositoryImpl;
import au.edu.rmit.sept.webapp.models.EventPhoto;
import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.enums.EventStatus;

import org.flywaydb.core.Flyway;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.assertj.core.api.Assertions.assertThat;
import java.math.BigDecimal;
import java.time.LocalDateTime;


@SpringBootTest
@ActiveProfiles("test")
public class PhotoRepositoryTest {

    private PhotoRepositoryImpl repo;

    private EventRepositoryImpl eventRepo; 

    @Autowired
    private Flyway flyway;

    @Autowired
    private JdbcTemplate jdbc;
    
    @Autowired
    private DataSource source;

    private Event event;


    @BeforeEach
    void setup() {
        flyway.clean();
        flyway.migrate();
        
        repo = new PhotoRepositoryImpl(source);
        eventRepo = new EventRepositoryImpl(source);

        event = eventRepo.create(new Event(       
            1L,
            1L,
            "Event1",
            "Description",
            EventStatus.UPCOMING,
            LocalDateTime.now().plusDays(1),
            LocalDateTime.now().plusDays(1),
            LocalDateTime.now(),
            "Location",
            "Room",
            10,
            new BigDecimal(10.0),
            null,
            "Organiser"
            ));

        jdbc.update("INSERT INTO EventPhotos (eventID, filepath) VALUES (" + event.id() +", '1/image.jpg')");   
        jdbc.update("INSERT INTO EventPhotos (eventID, filepath) VALUES (" + event.id() +", '1/image2.jpg')");        
    }

    @AfterEach
    void tearDown() {
        flyway.clean();
    }

    // Check findAll returns correct number of photos
    // Check filepaths are accurate
    @Test
    void findAllByEvent() {
        List<EventPhoto> photos = repo.findAllByEvent(event.id());

        assertEquals(2, photos.size());
        assertEquals("1/image.jpg", photos.get(0).filepath());

    }

    // Check photo will save correctly
    // Check ID is generated
    @Test
    void savePhoto_Successfully() {
        EventPhoto photo = new EventPhoto(null, event.id(), "1/image3.jpg");
        EventPhoto created = repo.create(photo);
        List<EventPhoto> photos = repo.findAllByEvent(event.id());

        assertEquals(photo.filepath(), created.filepath());
        assertThat(created.id()).isNotNull();

        assertEquals(3, photos.size());
    }

    // Test deletion by comparing photo list size before and after deletion
    @Test
    void deletePhoto_Successfully() {
    assertEquals(2, repo.findAllByEvent(event.id()).size());
    this.repo.deleteByID(1L);
    assertEquals(1, repo.findAllByEvent(event.id()).size());
    }

}

