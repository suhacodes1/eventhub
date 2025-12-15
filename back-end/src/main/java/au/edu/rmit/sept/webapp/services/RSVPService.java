package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.RSVP;
import au.edu.rmit.sept.webapp.models.enums.RSVPStatus;
import au.edu.rmit.sept.webapp.dtos.RSVPTally;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface RSVPService {
    // gets rsvps for the account
    List<RSVP> getMyRsvps(Long accountId);

    // gets upcoming rsvps
    List<RSVP> getMyUpcomingRsvps(Long accountId);

    // gets event and account based off id
    Optional<RSVP> getByEventAndAccount(Long eventId, Long accountId);

    // update and creates events
    RSVP createOrUpdate(Long eventId, Long accountId, RSVPStatus status, String qrCodeToken);

    // cancels rsvps
    void cancel(Long eventId, Long accountId);

    // organisers only - gets attendees
    List<Map<String, Object>> getAttendeesForEvent(Long eventId);

    // Get count of attendants per event
    int getAttendantsCount(Long eventID);
}
