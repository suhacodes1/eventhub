package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.models.UserInterest;
import au.edu.rmit.sept.webapp.services.UserInterestService;
import au.edu.rmit.sept.webapp.services.JWTService;
import au.edu.rmit.sept.webapp.services.AccountService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users/me/interests")
public class UserInterestController {

    private final UserInterestService userInterestService;
    private final JWTService jwt;
    private final AccountService accountService;

    public UserInterestController(UserInterestService userInterestService,
            JWTService jwt,
            AccountService accountService) {
        this.userInterestService = userInterestService;
        this.jwt = jwt;
        this.accountService = accountService;
    }

    @GetMapping
    public ResponseEntity<List<UserInterest>> getMyInterests(
            @CookieValue(value = "token", required = false) String token) {
        if (token == null || !jwt.validateToken(token)) {
            return ResponseEntity.status(401).build();
        }
        String email = jwt.getEmailFromToken(token);

        Long accountId = accountService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found for email: " + email))
                .id();

        return ResponseEntity.ok(userInterestService.getUserInterests(accountId));
    }

    @PostMapping
    public ResponseEntity<List<UserInterest>> updateMyInterests(
            @CookieValue(value = "token", required = false) String token,
            @RequestBody List<Long> interestIds) {
        if (token == null || !jwt.validateToken(token)) {
            return ResponseEntity.status(401).build();
        }
        String email = jwt.getEmailFromToken(token);

        Long accountId = accountService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found for email: " + email))
                .id();

        return ResponseEntity.ok(userInterestService.updateUserInterests(accountId, interestIds));
    }
}
