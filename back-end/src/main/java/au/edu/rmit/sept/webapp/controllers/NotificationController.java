package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.models.Notification;
import au.edu.rmit.sept.webapp.services.NotificationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import au.edu.rmit.sept.webapp.services.AccountService;
import au.edu.rmit.sept.webapp.models.Account;

import java.net.URI;
import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private static final String DEFAULT_TYPE = "INFO";

    private final NotificationService notificationService;
    private final AccountService accountService;

    public NotificationController(NotificationService notificationService, AccountService accountService) {
        this.accountService = accountService;
        this.notificationService = notificationService;
    }

    @GetMapping("/accounts/{accountId}")
    public ResponseEntity<List<Notification>> getNotificationsForAccount(@PathVariable Long accountId) {
        return ResponseEntity.ok(notificationService.getNotificationsForAccount(accountId));
    }

    @PostMapping
    public ResponseEntity<Notification> createNotification(@RequestBody NotificationRequest request) {
        validateRequest(request);
        Notification created = notificationService.createNotification(
                request.accountId(),
                request.type() != null ? request.type() : DEFAULT_TYPE,
                request.title(),
                request.body(),
                request.eventId());
        return ResponseEntity.created(URI.create("/api/notifications/" + created.id())).body(created);
    }

    @PostMapping("/{notificationId}/read")
    public ResponseEntity<Void> markNotificationAsRead(@PathVariable Long notificationId) {
        notificationService.markAsRead(notificationId);
        return ResponseEntity.noContent().build();
    }

    private void validateRequest(NotificationRequest request) {
        Objects.requireNonNull(request, "Request payload is required");
        if (request.accountId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Account ID is required");
        }
        if (request.title() == null || request.title().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Notification title is required");
        }
        if (request.body() == null || request.body().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Notification body is required");
        }
    }

    @PatchMapping("/{accountId}/notifications-preferences")
    public ResponseEntity<Account> updateNotificationsEnabled(@PathVariable Long accountId, @RequestParam boolean notificationsEnabled) {
        return ResponseEntity.ok(accountService.updateNotificationsEnabled(accountId, notificationsEnabled));
    }

    @GetMapping("/{accountId}/notifications-preferences")
    public ResponseEntity<Account> getNotificationsEnabled(@PathVariable Long accountId) {
        return ResponseEntity.ok(accountService.findById(accountId));
    }

    @GetMapping("/{accountId}/email-notifications-preferences")
    public ResponseEntity<Account> getEmailNotificationsEnabled(@PathVariable Long accountId) {
        return ResponseEntity.ok(accountService.findById(accountId));
    }
    
    @PatchMapping("/{accountId}/email-notifications-preferences")
    public ResponseEntity<Account> updateEmailNotificationsEnabled(@PathVariable Long accountId, @RequestParam boolean emailNotificationsEnabled) {
        return ResponseEntity.ok(accountService.updateEmailNotificationsEnabled(accountId, emailNotificationsEnabled));
    }

    public record NotificationRequest(Long accountId, String type, String title, String body, Long eventId) {
    }
}
