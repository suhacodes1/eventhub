package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.repositories.EventRepositoryImpl;
import au.edu.rmit.sept.webapp.repositories.EventRepository;
import au.edu.rmit.sept.webapp.models.enums.EventStatus;
import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.Tag;
import au.edu.rmit.sept.webapp.models.EventTag;

import java.math.BigDecimal;
import java.sql.Timestamp;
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

@Import(EventRepositoryImpl.class)
@SpringBootTest
@ActiveProfiles("test")
class EventRepositoryTests {

    @Nested
    class CreateEventTests {


        @Autowired
        private JdbcTemplate jdbc;

        @Autowired
        private EventRepositoryImpl repository;

        @BeforeEach
        void setup() {
            jdbc.execute("DELETE FROM Events");
            jdbc.execute("DELETE FROM EventTags");
            jdbc.execute("DELETE FROM UserInterests");
            jdbc.execute("DELETE FROM Tags");
                        
        }

        // Test event was created successfully
        @Test
        void createEvent() {
            List<String> tags = new ArrayList();
            tags.add("Tag");
            Event customEvent = new Event(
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
                tags,
                "Organiser"
            );

            Event createdEvent = repository.create(customEvent);

            List<Tag> createdTags = jdbc.query(
                "SELECT ID, Name FROM Tags",
                (rs, rowNum) -> new Tag(
                    rs.getLong("ID"),
                    rs.getString("Name")
                )
            );  

            // Get Many-to-Many relationship
            List<EventTag> createdEventTags = jdbc.query(
                "SELECT EventID, TagID FROM EventTags",
                (rs, rowNum) -> new EventTag(
                    rs.getLong("EventID"),
                    rs.getLong("TagID")
                )
            );

            assertEquals(customEvent.title(), createdEvent.title());
            assertEquals(createdEvent.tags().get(0), createdTags.get(0).name());
            assertEquals(createdTags.get(0).id(), createdEventTags.get(0).tagID());
        }

        @Test
        void createEventMultipleTags() {
            List<String> tags = new ArrayList();
            tags.add("Tag");
            tags.add("Tag2");
            Event customEvent = new Event(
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
                tags,
                "Organiser"
            );

            Event createdEvent = repository.create(customEvent);

            List<Tag> createdTags = jdbc.query(
                "SELECT ID, Name FROM Tags",
                (rs, rowNum) -> new Tag(
                    rs.getLong("ID"),
                    rs.getString("Name")
                )
            );  

            // Get Many-to-Many relationship
            List<EventTag> createdEventTags = jdbc.query(
                "SELECT EventID, TagID FROM EventTags",
                (rs, rowNum) -> new EventTag(
                    rs.getLong("EventID"),
                    rs.getLong("TagID")
                )
            );

            assertEquals(2, createdTags.size());
            assertEquals(2, createdEventTags.size());

            assertEquals(customEvent.title(), createdEvent.title());
            assertEquals(createdEvent.tags().get(0), createdTags.get(0).name());
            assertEquals(createdTags.get(0).id(), createdEventTags.get(0).tagID());
            assertEquals(createdEvent.tags().get(1), createdTags.get(1).name());        
            assertEquals(createdTags.get(1).id(), createdEventTags.get(1).tagID());
        }

        // Test if not tags have been created, or EventTag relationships
        @Test
        void createEventNoTags() {

            Event customEvent = new Event(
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
            );

            Event createdEvent = repository.create(customEvent);

            List<Tag> createdTags = jdbc.query(
                "SELECT ID, Name FROM Tags",
                (rs, rowNum) -> new Tag(
                    rs.getLong("ID"),
                    rs.getString("Name")
                )
            );  

            // Get Many-to-Many relationship
            List<EventTag> createdEventTags = jdbc.query(
                "SELECT EventID, TagID FROM EventTags",
                (rs, rowNum) -> new EventTag(
                    rs.getLong("EventID"),
                    rs.getLong("TagID")
                )
            );

            assertEquals(customEvent.title(), createdEvent.title());
            assertEquals(0, createdTags.size());
            assertEquals(0, createdEventTags.size());


        }

        // If no end date has been set in database
        @Test
        void createEventNoEndDate() {
            Event customEvent = new Event(
                1L,
                1L,
                "Event1",
                "Description",
                EventStatus.UPCOMING,
                LocalDateTime.now().plusDays(1),
                null,
                LocalDateTime.now(),
                "Location",
                "Room",
                10,
                new BigDecimal(10.0),
                null,
                "Organiser"
            );

            Event createdEvent = repository.create(customEvent);

            assertEquals(customEvent.title(), createdEvent.title());
            assertEquals(null, createdEvent.endTime());

        }

    }    

    @Nested
    class ReadUpdateDeleteTests {
        @Autowired
        private JdbcTemplate jdbc;

        @Autowired
        private EventRepositoryImpl repository;
        private Event createdEvent;
        private Event createdEvent2;
        private Event customEvent;
        private Event customEvent2;

        
        @BeforeEach
        void setup() {
            
            List<String> tags = new ArrayList();
            tags.add("Tag");
            tags.add("Tag2");
            customEvent = new Event(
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
                tags,
                "Organiser"
            );

            List<String> tags2 = new ArrayList();
            tags2.add("Tag");
            tags2.add("Tag3");
            
            customEvent2 = new Event(
                2L,
                2L,
                "Event2",
                "Description",
                EventStatus.UPCOMING,
                LocalDateTime.now().plusDays(1),
                LocalDateTime.now().plusDays(1),
                LocalDateTime.now(),
                "Location",
                "Room",
                15,
                new BigDecimal(12.0),
                tags2,
                "Organiser"
            );


            jdbc.execute("DELETE FROM Events");
            createdEvent = repository.create(customEvent);
            createdEvent2 = repository.create(customEvent2);
        }

        @AfterEach
        void tearDown() {
            createdEvent = null;
            createdEvent2 = null;
        }

            
        // get 1 event by ID
        @Test
        void findOne() {
            Event event = repository.findOne(createdEvent.id()).orElse(null);
            assertEquals(customEvent.title(), event.title());
            assertEquals(createdEvent.id(), event.id());

            assertEquals(createdEvent.tags().get(1), event.tags().get(1));
        }

        // Test no event is returned for an invalid id
        @Test
        void findOneInvalidID() {
            Event event = repository.findOne(5L).orElse(null);
            assertEquals(null, event);
        }


        // Get all events
        @Test
        void findAllEvents() {
            List<Event> events = repository.findAll();

            assertAll("All events found", 
                () -> assertEquals(2, events.size()),
                () -> assertEquals(createdEvent.id(), events.get(0).id()),
                () -> assertEquals(customEvent.title(), events.get(0).title()),
                () -> assertEquals(createdEvent2.id(), events.get(1).id()),
                () -> assertEquals(customEvent2.title(), events.get(1).title())
            );
        }

        // Get all events from organiser id
        @Test
        void getEventByOrganiserID() {
            List<Event> events = repository.findAllByOrganiserID(1l);

            assertEquals(1, events.size());
            assertEquals(createdEvent.id(), events.get(0).id());
            assertEquals(customEvent.title(), events.get(0).title());
        }

        // Test no events are returned for an invalid organiser ID
        @Test
        void getEventByOrganiserIDInvalidID() {
            List<Event> events = repository.findAllByOrganiserID(5l);

            assertEquals(0, events.size());
        }

        // Search events by title
        @Test
        void searchEventsByTitle() {
            List<Event> events = repository.search("Event2", null, null);
            
            assertEquals(1, events.size());
            assertEquals(createdEvent2.id(), events.get(0).id());
            assertEquals(customEvent2.title(), events.get(0).title());
        }

        // Attempt a search with a non-existent title
        @Test
        void searchEventsByTitleInvalidTitle() {
            List<Event> events = repository.search("dadsadasdasdadasda", null, null);
            
            assertEquals(0, events.size());
        }
        

        // Search events by tag
        @Test
        void searchEventsByTag() {
            List<Event> events = repository.search(null, "Tag", null);

            assertAll("Searched events by Tag", 
                () -> assertEquals(2, events.size()),
                () -> assertEquals(createdEvent.id(), events.get(0).id()),
                () -> assertEquals(customEvent.title(), events.get(0).title()),
                () -> assertEquals(createdEvent2.id(), events.get(1).id()),
                () -> assertEquals(customEvent2.title(), events.get(1).title())
            );
        }
        // Attempt a search with a non-existent tag
        @Test
        void searchEventsByTitleInvalidTag() {
            List<Event> events = repository.search(null, "Tag99", null);
            
            assertEquals(0, events.size());
        }
        

        // search events by date
        @Test
        void searchEventsByDate() {
            List<Event> events = repository.search(null, null, LocalDateTime.now());

            assertAll("Searched events by Date", 
                () -> assertEquals(2, events.size()),
                () -> assertEquals(createdEvent.id(), events.get(0).id()),
                () -> assertEquals(customEvent.title(), events.get(0).title()),
                () -> assertEquals(createdEvent2.id(), events.get(1).id()),
                () -> assertEquals(customEvent2.title(), events.get(1).title())
            );
        }

        // Attempt a search with an invalid date
        @Test
        void searchEventsByTitleInvalidDate() {
            List<Event> events = repository.search(null, null, LocalDateTime.now().plusYears(1));
            assertEquals(0, events.size());
        }
        

        
        // Test updating event
        @Test
        void update() {
            List<String> tags = new ArrayList();
            tags.add("Tag");
            Event updatedEvent= new Event(
                createdEvent.id(),
                1L,
                "New Title",
                "Description",
                EventStatus.UPCOMING,
                LocalDateTime.now().plusDays(1),
                null,
                LocalDateTime.now(),
                "Location",
                "Room",
                10,
                new BigDecimal(10.0),
                null,
                "Organiser"
            );

            repository.update(updatedEvent);

            //Get event after update
            Event afterUpdate = repository.findOne(createdEvent.id()).orElse(null);
            
            assertEquals("New Title", afterUpdate.title());
    
        }


        // Test deleting event
        @Test
        void delete() {
            
            // Check that the correct number of entries are in the database
            int count = jdbc.queryForObject("SELECT COUNT(*) FROM events", Integer.class);
            assertEquals(2, count);

            //Check that the function successfully reduced the amount of entries
            repository.delete(createdEvent.id());
            count = jdbc.queryForObject("SELECT COUNT(*) FROM events", Integer.class);
            assertEquals(1, count);
            Event event = repository.findOne(createdEvent.id()).orElse(null);
            assertEquals(null, event);
            //Check that the function deleted the correct entry
        }

        // Test find by status upcoming
        @Test
        void findByStatus() {
            List<Event> events = repository.findByStatus(EventStatus.UPCOMING);

            assertAll("Found Events by status UPCOMING", 
                () -> assertEquals(2, events.size()),
                () -> assertEquals(createdEvent.id(), events.get(0).id()),
                () -> assertEquals(customEvent.status(), events.get(0).status()),
                () -> assertEquals(createdEvent2.id(), events.get(1).id()),
                () -> assertEquals(customEvent2.status(), events.get(1).status())
            );
        }

        // Test find by status cancelled
        @Test
        void findByStatusCancelled() {
            List<Event> events = repository.findByStatus(EventStatus.CANCELLED);
            assertEquals(0, events.size());
        }

        
        @Test
        void updateStatus() {
            Event updatedEvent = repository.updateStatus(createdEvent.id(), EventStatus.COMPLETED);

            assertEquals(EventStatus.COMPLETED, updatedEvent.status());
        }


    }


}
