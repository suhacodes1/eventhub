package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.models.Account;
import au.edu.rmit.sept.webapp.services.AccountService;
import au.edu.rmit.sept.webapp.services.AuditService;
import au.edu.rmit.sept.webapp.services.JWTService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/accounts")
public class AdminAccountController {

    private final AccountService service;
    private final AuditService auditService;
    private final JWTService jwtService;

    public AdminAccountController(AccountService service, AuditService auditService, JWTService jwtService) {
        this.service = service;
        this.auditService = auditService;
        this.jwtService = jwtService;
    }

    // Deactivate / Reinstate 
    @PatchMapping("/{id}/active")
    public ResponseEntity<Account> setActive(
            @PathVariable Long id,
            @RequestParam boolean active,
            @CookieValue("token") String token) {

        Account updated = service.updateActiveStatus(id, active);

        // get admin email from JWT
        String adminEmail = jwtService.getEmailFromToken(token);

        // log action
        String action = active ? "REINSTATE_ACCOUNT" : "DEACTIVATE_ACCOUNT";
        String details = active ? "Account reinstated by admin" : "Account deactivated by admin";
        auditService.log(action, "Account", id, adminEmail, details);

        return ResponseEntity.ok(updated);
    }

    // List all accounts
    @GetMapping("")
    public ResponseEntity<List<Account>> getAllAccounts() {
        return ResponseEntity.ok(service.getAllAccounts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Account> getAccountById(@PathVariable Long id) {
        return ResponseEntity.ok(service.findById(id));
    }
}
