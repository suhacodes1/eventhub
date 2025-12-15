
package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.RSVP;
import au.edu.rmit.sept.webapp.models.enums.RSVPStatus;
import au.edu.rmit.sept.webapp.dtos.RSVPTally;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface RSVPRepository {
    // finds the account to rsvp
    List<RSVP> findByAccountId(Long accountId);

    // finds upcoming events through account id
    List<RSVP> findUpcomingByAccountId(Long accountId);

    // Gets tally of rsvp types per event
    Optional<RSVPTally> getRSVPTallyPerEvent(Long id);

    // Gets count of 'going' RSVP per event
    int getAttendantsCountPerEvent(Long id); 

    // gets rsvp per event (for organisers)
    List<RSVP> findByEventId(Long eventId);

    // gets rsvp per event
    List<Map<String, Object>> findAttendeesByEventId(Long eventId);

    // Most recent RSVPed event IDs for a user
    List<Long> findRecentRSVPEventIds(Long accountId, int limit);
    
    // finds event and acc
    Optional<RSVP> findByEventAndAccount(Long eventId, Long accountId);

    // saves RSVP
    RSVP save(Long eventId, Long accountId, RSVPStatus status, String qrCodeToken);

    // deletes RSVP
    void delete(Long eventId, Long accountId);

    // for badges
    int countByAccountId(Long accountId);
}
