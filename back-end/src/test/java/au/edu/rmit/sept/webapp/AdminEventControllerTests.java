package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.controllers.AdminEventController;
import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.enums.EventStatus;
import au.edu.rmit.sept.webapp.services.AuditService;
import au.edu.rmit.sept.webapp.services.EventService;
import au.edu.rmit.sept.webapp.services.JWTService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import org.springframework.mock.web.MockCookie;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AdminEventController.class)
class AdminEventControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private EventService eventService;

    @MockBean
    private AuditService auditService;

    @MockBean
    private JWTService jwtService;

    private Event buildMockEvent() {
        return new Event(
                1L,
                10L,
                "Tech Talk",
                "Latest in AI",
                EventStatus.UPCOMING,
                LocalDateTime.now().plusDays(1),
                LocalDateTime.now().plusDays(1).plusHours(2),
                LocalDateTime.now(),
                "Building 80",
                "Room 101",
                100,
                new BigDecimal("10.00"),
                Arrays.asList("Tech", "AI"),
                "Suha"
        );
    }

    @Test
    void getReportedEvents() throws Exception {
        List<Event> events = Arrays.asList(buildMockEvent());
        Mockito.when(eventService.getReportedEvents()).thenReturn(events);

        mockMvc.perform(get("/api/admin/events/reported"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Tech Talk"))
                .andExpect(jsonPath("$[0].organiserName").value("Suha"));
    }

    @Test
    void reportEvent() throws Exception {
        Event mockEvent = buildMockEvent();
        Mockito.when(eventService.markReported(1L)).thenReturn(mockEvent);

        mockMvc.perform(patch("/api/admin/events/1/report"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Tech Talk"))
                .andExpect(jsonPath("$.status").value("UPCOMING")); 
    }

    @Test
    void deleteEvent() throws Exception {
        Mockito.when(jwtService.getEmailFromToken("validToken")).thenReturn("admin@test.com");

        mockMvc.perform(delete("/api/admin/events/1/delete")
                .cookie(new MockCookie("token", "validToken")))
                .andExpect(status().isOk())
                .andExpect(content().string("Event deleted"));
        Mockito.verify(auditService).log(eq("DELETE_EVENT"), eq("Event"), eq(1L),
                eq("admin@test.com"), anyString());
    }
}
