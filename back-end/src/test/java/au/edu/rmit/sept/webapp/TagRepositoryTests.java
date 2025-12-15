package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.repositories.TagRepositoryImpl;
import au.edu.rmit.sept.webapp.repositories.TagRepository;
import au.edu.rmit.sept.webapp.models.Tag;

import java.time.LocalDateTime;
import java.util.*;

import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

import org.springframework.test.context.ActiveProfiles;
import org.w3c.dom.events.EventTarget;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

@Import(TagRepositoryImpl.class)
@SpringBootTest
@ActiveProfiles("test")
class TagRepositoryTests {
    
    @Autowired
    private JdbcTemplate jdbc;
    
    @Autowired
    private TagRepositoryImpl repository;

    @BeforeEach
    void setup() {
        jdbc.execute("DELETE FROM EventTags");
        jdbc.execute("DELETE FROM UserInterests");
        jdbc.execute("DELETE FROM Tags");

    }

    // Test find all tags in table
    @Test
    void findAll() {

        jdbc.update("INSERT INTO Tags (name) VALUES('Tag1')");
        jdbc.update("INSERT INTO Tags (name) VALUES('Tag2')");

        List<Tag> tags = repository.findAll();

        assertEquals(2, tags.size());
        assertEquals("Tag1", tags.get(0).name());
        assertEquals("Tag2", tags.get(1).name());
    }

    // Test finding tags in empty table
    @Test
    void findAllNoTags() {
        List<Tag> tags = repository.findAll();

        assertEquals(0, tags.size());
    }        

    // Test creating tag
    @Test
    void createTag() {
        repository.create("Tag3");
        
        List<Tag> tags = repository.findAll();
        repository.findAll();

        assertEquals(1, tags.size());
        assertEquals("Tag3", tags.get(0).name());
    
    }

}