package au.edu.rmit.sept.webapp.controllers;

import au.edu.rmit.sept.webapp.models.RSVP;
import au.edu.rmit.sept.webapp.models.enums.RSVPStatus;
import au.edu.rmit.sept.webapp.services.JWTService;
import au.edu.rmit.sept.webapp.services.RSVPService;
import au.edu.rmit.sept.webapp.services.EmailService;
import au.edu.rmit.sept.webapp.services.EventService;
import au.edu.rmit.sept.webapp.services.AccountService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.sql.DataSource;

import java.time.LocalDateTime;
import java.sql.*;
import java.util.*;

@RestController
@RequestMapping("/api/rsvps")
public class RSVPController {

    private final DataSource source;
    private final JWTService jwtService;
    private final RSVPService rsvpService;
    private final EmailService emailService;
    private final EventService eventService;
    private final AccountService accountService;

    public RSVPController(DataSource source, JWTService jwtService, RSVPService rsvpService, EmailService emailService, EventService eventService, AccountService accountService) {
        this.source = source;
        this.jwtService = jwtService;
        this.rsvpService = rsvpService;
        this.emailService = emailService;
        this.eventService = eventService;
        this.accountService = accountService;
    }

    // rsvps according to the user
    @GetMapping("/my")
    public ResponseEntity<?> getMyRsvps(
            // gets token accordingly - makes sure they are logged in
            @CookieValue(value = "token", required = false) String token) {

        if (token == null || !jwtService.validateToken(token)) {
            return ResponseEntity.status(401).body("Not logged in");
        }

        try (Connection conn = source.getConnection()) {
            // gets email from token
            String email = jwtService.getEmailFromToken(token);

            // find AccountID from Accounts table
            PreparedStatement accStmt = conn.prepareStatement(
                    "SELECT ID FROM Accounts WHERE Email = ?");
            accStmt.setString(1, email);
            ResultSet accRs = accStmt.executeQuery();

            if (!accRs.next()) {
                return ResponseEntity.status(404).body("Account not found");
            }
            int accountId = accRs.getInt("ID");

            // get all RSVP'ed events for this account
            PreparedStatement stmt = conn.prepareStatement(
                    "SELECT e.ID, e.Title, e.Location, e.StartTime, r.Status, r.QRCodeToken " +
                            "FROM RSVPs r " +
                            "JOIN Events e ON r.EventID = e.ID " +
                            "WHERE r.AccountID = ? AND r.Status = 'GOING'");
            stmt.setInt(1, accountId);

            ResultSet rs = stmt.executeQuery();
            List<Map<String, Object>> results = new ArrayList<>();

            while (rs.next()) {
                Map<String, Object> event = new HashMap<>();
                event.put("id", rs.getInt("ID"));
                event.put("title", rs.getString("Title"));
                event.put("location", rs.getString("Location"));
                event.put("startTime", rs.getTimestamp("StartTime"));
                event.put("status", rs.getString("Status"));
                event.put("qrCodeToken", rs.getString("QRCodeToken"));
                results.add(event);
            }

            return ResponseEntity.ok(results);

        } catch (SQLException e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    // rsvp to the event
    @PostMapping("/{eventId}")
    public ResponseEntity<?> rsvpEvent(
            @PathVariable Long eventId,
            @RequestParam(defaultValue = "GOING") String status,
            @CookieValue(value = "token", required = false) String token) {

        if (token == null || !jwtService.validateToken(token)) {
            return ResponseEntity.status(401).body("Not logged in");
        }

        try (Connection conn = source.getConnection()) {
            String email = jwtService.getEmailFromToken(token);
            Integer accountId = findAccountId(conn, email);
            if (accountId == null) {
                return ResponseEntity.status(404).body("Account not found");
            }

            String qrCodeToken = UUID.randomUUID().toString();

            RSVP rsvp = rsvpService.createOrUpdate(
                    eventId,
                    accountId.longValue(),
                    RSVPStatus.valueOf(status.toUpperCase()),
                    qrCodeToken);

            // send confirmation email
            if (rsvp.getStatus() == RSVPStatus.GOING) {
                emailService.sendConfirmationEmail(email, "RSVP confirmation", accountService.findById(accountId.longValue()).name(), eventService.getEventById(eventId).map(e -> e.title()).orElse("Event"), eventService.getEventById(eventId).map(e -> e.startTime()).orElse(LocalDateTime.now()), eventService.getEventById(eventId).map(e -> e.startTime()).orElse(LocalDateTime.now()), eventService.getEventById(eventId).map(e -> e.location()).orElse("Location"));
            }

            return ResponseEntity.ok(Map.of(
                    "eventId", eventId,
                    "status", rsvp.getStatus().name(),
                    "qrCodeToken", rsvp.getQrCodeToken(),
                    "newlyAwardedBadges", rsvp.getNewlyAwardedBadges()));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    // cancel rsbp
    @DeleteMapping("/{eventId}")
    public ResponseEntity<?> cancelRsvp(
            @PathVariable int eventId,
            @CookieValue(value = "token", required = false) String token) {

        if (token == null || !jwtService.validateToken(token)) {
            return ResponseEntity.status(401).body("Not logged in");
        }

        try (Connection conn = source.getConnection()) {
            String email = jwtService.getEmailFromToken(token);

            PreparedStatement accStmt = conn.prepareStatement(
                    "SELECT ID FROM Accounts WHERE Email = ?");
            accStmt.setString(1, email);
            ResultSet accRs = accStmt.executeQuery();
            if (!accRs.next()) {
                return ResponseEntity.status(404).body("Account not found");
            }
            int accountId = accRs.getInt("ID");

            PreparedStatement stmt = conn.prepareStatement(
                    "DELETE FROM RSVPs WHERE EventID = ? AND AccountID = ?");
            stmt.setInt(1, eventId);
            stmt.setInt(2, accountId);
            stmt.executeUpdate();

            return ResponseEntity.ok("RSVP cancelled");

        } catch (SQLException e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    // viewing full list of RSVPs
    @GetMapping("/my/upcoming")
    public ResponseEntity<?> getMyUpcomingRsvps(
            @CookieValue(value = "token", required = false) String token) {

        if (token == null || !jwtService.validateToken(token)) {
            return ResponseEntity.status(401).body(Map.of("message", "Not logged in"));
        }

        try (Connection conn = source.getConnection()) {
            String email = jwtService.getEmailFromToken(token);
            Integer accountId = findAccountId(conn, email);
            if (accountId == null) {
                return ResponseEntity.status(404).body(Map.of("message", "Account not found"));
            }

            // Upcoming + GOING only
            PreparedStatement stmt = conn.prepareStatement(
                    "SELECT e.ID, e.Title, e.Location, e.StartTime, e.EndTime, r.Status, r.QRCodeToken " +
                            "FROM RSVPs r " +
                            "JOIN Events e ON r.EventID = e.ID " +
                            "WHERE r.AccountID = ? " +
                            "  AND r.Status = 'GOING' " +
                            "  AND e.StartTime >= CURRENT_TIMESTAMP " +
                            "ORDER BY e.StartTime ASC");

            stmt.setInt(1, accountId);
            ResultSet rs = stmt.executeQuery();

            List<Map<String, Object>> items = new ArrayList<>();
            while (rs.next()) {
                Map<String, Object> event = new HashMap<>();
                event.put("id", rs.getInt("ID"));
                event.put("title", rs.getString("Title")); // event name
                event.put("location", rs.getString("Location")); // location
                event.put("startTime", rs.getTimestamp("StartTime")); // date/time
                event.put("endTime", rs.getTimestamp("EndTime"));
                event.put("status", rs.getString("Status"));
                event.put("qrCodeToken", rs.getString("QRCodeToken"));
                items.add(event);
            }

            if (items.isEmpty()) {
                return ResponseEntity.ok(Map.of(
                        "items", List.of(),
                        "total", 0,
                        "message", "You have no upcoming RSVP'd events"));
            }

            return ResponseEntity.ok(Map.of("items", items, "total", items.size()));
        } catch (SQLException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Error: " + e.getMessage()));
        }
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<?> getRsvpsForEvent(
            @PathVariable Long eventId,
            @CookieValue(value = "token", required = false) String token) {

        if (token == null || !jwtService.validateToken(token)) {
            return ResponseEntity.status(401).body("Not logged in");
        }

        try (Connection conn = source.getConnection()) {
            String email = jwtService.getEmailFromToken(token);
            Integer organiserId = findAccountId(conn, email);

            // Verify organiser owns this event
            PreparedStatement check = conn.prepareStatement(
                    "SELECT CreatedBy FROM Events WHERE ID = ?");
            check.setLong(1, eventId);
            ResultSet rsCheck = check.executeQuery();

            if (!rsCheck.next()) {
                return ResponseEntity.status(404).body("Event not found");
            }

            int createdBy = rsCheck.getInt("CreatedBy");
            if (organiserId == null || createdBy != organiserId) {
                return ResponseEntity.status(403).body("Not authorised to view RSVPs for this event");
            }

            // Fetch attendees with name/email/status
            List<Map<String, Object>> attendees = rsvpService.getAttendeesForEvent(eventId);
            return ResponseEntity.ok(attendees);

        } catch (SQLException e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/event/count/{id}")
    public ResponseEntity<Integer> getRSVPCountForEvent(@PathVariable Long id) {
        int count = rsvpService.getAttendantsCount(id);
        return ResponseEntity.ok(count);

    }




    /** helper (add-only) to resolve the account id from email */
    private Integer findAccountId(Connection conn, String email) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement("SELECT ID FROM Accounts WHERE Email = ?")) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getInt("ID") : null;
            }
        }
    }
}
