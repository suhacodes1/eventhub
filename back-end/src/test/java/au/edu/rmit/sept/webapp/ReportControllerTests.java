package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.controllers.ReportController;
import au.edu.rmit.sept.webapp.models.Report;
import au.edu.rmit.sept.webapp.services.ReportService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ReportController.class)
class ReportControllerTests {

        @Autowired
        private MockMvc mockMvc;

        @MockBean
        private ReportService reportService;

        @Test
        void saveReport() throws Exception {
                Report mockReport = new Report(1L, 2L, "Inappropriate content", LocalDateTime.now());
                Mockito.when(reportService.createReport(any(Report.class))).thenReturn(mockReport);

                mockMvc.perform(post("/api/reports")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"eventID\":1,\"reportedBy\":2,\"reason\":\"Inappropriate content\"}"))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.eventID").value(1))
                                .andExpect(jsonPath("$.reportedBy").value(2))
                                .andExpect(jsonPath("$.reason").value("Inappropriate content"));
        }

        @Test
        void getReportsByEventId_NotFound() throws Exception {
                Mockito.when(reportService.getReportByEventId(999L)).thenReturn(Collections.emptyList());

                mockMvc.perform(get("/api/reports/admin/999"))
                                .andExpect(status().isNotFound())
                                .andExpect(content().string(""));
        }

        @Test
        void getAllReports() throws Exception {
                List<Report> reports = Arrays.asList(
                                new Report(1L, 2L, "Test reason", LocalDateTime.now()),
                                new Report(2L, 3L, "Another reason", LocalDateTime.now()));
                Mockito.when(reportService.getAllReports()).thenReturn(reports);

                mockMvc.perform(get("/api/reports/admin"))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$[0].reason").value("Test reason"))
                                .andExpect(jsonPath("$[1].reason").value("Another reason"));
        }
}
