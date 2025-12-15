package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.controllers.AdminAccountController;
import au.edu.rmit.sept.webapp.models.Account;
import au.edu.rmit.sept.webapp.models.enums.Role;
import au.edu.rmit.sept.webapp.services.AccountService;
import au.edu.rmit.sept.webapp.services.AuditService;
import au.edu.rmit.sept.webapp.services.JWTService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;


import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import org.springframework.mock.web.MockCookie;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AdminAccountController.class)
class AdminAccountControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AccountService accountService;

    @MockBean
    private AuditService auditService;

    @MockBean
    private JWTService jwtService;

    @Test
    void deactivateAccount() throws Exception {
        Account mockAcc = new Account(1L, "Suha", "suha@test.com", "hash", Role.STUDENT, false, LocalDateTime.now(), true, true);

        Mockito.when(accountService.updateActiveStatus(1L, false)).thenReturn(mockAcc);
        Mockito.when(jwtService.getEmailFromToken("validToken")).thenReturn("admin@test.com");

        mockMvc.perform(patch("/api/admin/accounts/1/active")
                .param("active", "false")
                .cookie(new MockCookie("token", "validToken")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        Mockito.verify(auditService).log(eq("DEACTIVATE_ACCOUNT"), eq("Account"), eq(1L),
                eq("admin@test.com"), anyString());
    }

    @Test
    void reinstateAccount() throws Exception {
        Account mockAcc = new Account(1L, "Suha", "suha@test.com", "hash", Role.STUDENT, true, LocalDateTime.now(), true, true);

        Mockito.when(accountService.updateActiveStatus(1L, true)).thenReturn(mockAcc);
        Mockito.when(jwtService.getEmailFromToken("validToken")).thenReturn("admin@test.com");

        mockMvc.perform(patch("/api/admin/accounts/1/active")
                .param("active", "true")
                .cookie(new MockCookie("token", "validToken")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(true));

        Mockito.verify(auditService).log(eq("REINSTATE_ACCOUNT"), eq("Account"), eq(1L),
                eq("admin@test.com"), anyString());
    }

    @Test
    void getAllAccounts() throws Exception {
        List<Account> accounts = Arrays.asList(
                new Account(1L, "Suha", "suha@test.com", "hash", Role.STUDENT, true, LocalDateTime.now(), true, true)
        );

        Mockito.when(accountService.getAllAccounts()).thenReturn(accounts);

        mockMvc.perform(get("/api/admin/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email").value("suha@test.com"));
    }
}
