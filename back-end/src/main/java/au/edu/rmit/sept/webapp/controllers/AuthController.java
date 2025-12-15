package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.dtos.SignUpRequest;
import au.edu.rmit.sept.webapp.dtos.LogInRequest;
import au.edu.rmit.sept.webapp.models.Account;
import au.edu.rmit.sept.webapp.services.AccountService;
import au.edu.rmit.sept.webapp.services.JWTService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Map;

// Rest Controller 
@RestController
// all endpoints start with api/auth
@RequestMapping("/api/auth")
public class AuthController {
    // manages accounts
    private final AccountService accountService;
    // creates JWTs
    private final JWTService jwtService;
    // checks password hashes
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // constructor - passes in AccountService and JWT Service
    public AuthController(AccountService accountService, JWTService jwtService) {
        this.accountService = accountService;
        this.jwtService = jwtService;
    }

    // sign up request from dtos folder , accepts a cookie from frontend
    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignUpRequest request, HttpServletResponse response) {
        // if email exists , send error message
        if (accountService.existsByEmail(request.email())) {
            return ResponseEntity.badRequest().body("Email already exists");
        }
        // creates a new account
        Account account = accountService.create(
                request.name(),
                request.email(),
                request.password(),
                request.role().name());
        // creates a JWT token for the new account
        String token = jwtService.generateToken(
                account.email(),
                account.role().name(),
                account.name(),
                account.id().intValue());
        addCookie(response, token);
        // ok = 200 account details are set
        return ResponseEntity.ok(Map.of(
                "email", account.email(),
                "name", account.name(),
                "role", account.role(),
                "id", account.id()));
    }

    // sign in function
    @PostMapping("/signin")
    // looks up the email and if found then check the password (hashed)
    public ResponseEntity<?> signin(@RequestBody LogInRequest request, HttpServletResponse response) {
        return accountService.findByEmail(request.email())
                .map(acc -> {
                    if (!passwordEncoder.matches(request.password(), acc.passwordHash())) {
                        return ResponseEntity.status(401).body("Incorrect password");
                    }
                    // if account is deactivated, block login
                    if (!acc.active()) {
                        return ResponseEntity.status(403).body("Account deactivated");
                    }
                    // password is correct then JWT and cookie is set
                    String token = jwtService.generateToken(
                            acc.email(),
                            acc.role().name(),
                            acc.name(),
                            acc.id().intValue());
                    addCookie(response, token);
                    // 200 = ok log in success else throw error message
                    return ResponseEntity.ok(Map.of(
                            "email", acc.email(),
                            "name", acc.name(),
                            "role", acc.role(),
                            "id", acc.id()));
                })
                .orElse(ResponseEntity.status(404).body("Account not found"));
    }

    // logout function
    @PostMapping("/logout")
    // clears any token cookie and success message = logout success
    public ResponseEntity<?> logout(HttpServletResponse response) {
        Cookie cookie = new Cookie("token", "");
        cookie.setHttpOnly(true);
        cookie.setSecure(false);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
        return ResponseEntity.ok("Logged out successfully");
    }

    // checks session - reads token cookie if its there
    @GetMapping("/session")
    public ResponseEntity<?> checkSession(@CookieValue(value = "token", required = false) String token) {
        // token is missing / invalid return = active false
        try {
            if (token == null || token.isEmpty() || !jwtService.validateToken(token)) {
                return ResponseEntity.ok(Map.of("active", false));
            }
            // gets info from the JWT service
            String email = jwtService.getEmailFromToken(token);
            String role = jwtService.getRoleFromToken(token);
            String name = jwtService.getNameFromToken(token);
            int id = jwtService.getIdFromToken(token);
            // verify the account is still active; if not, treat as inactive session
            boolean isActive = accountService.findByEmail(email)
                    .map(Account::active)
                    .orElse(false);
            if (!isActive) {
                return ResponseEntity.ok(Map.of("active", false));
            }

            // 200 = ok user details are extracted
            return ResponseEntity.ok(Map.of(
                    "active", true,
                    "user", Map.of(
                            "email", email,
                            "role", role,
                            "name", name,
                            "id", id)));
        } catch (Exception e) {
            // instead of 500, return inactive session
            return ResponseEntity.ok(Map.of("active", false));
        }
    }

    // helper method - adds cookie (MAKES COOKIEE)
    private void addCookie(HttpServletResponse response, String token) {
        // token is set
        Cookie cookie = new Cookie("token", token);
        // JS can't read so true
        cookie.setHttpOnly(true);
        // allow ONLY HTTP (diff for https)
        cookie.setSecure(false);
        // valid = whole site
        cookie.setPath("/");
        // 1 day token valid
        cookie.setMaxAge(24 * 60 * 60);
        // adds cookie
        response.addCookie(cookie);
    }
}
