package au.edu.rmit.sept.webapp.models;

import java.util.List;
import au.edu.rmit.sept.webapp.models.enums.RSVPStatus;

// changed to class instead of record - so they can be changed easily
public class RSVP {
        private Long id;
        private Long eventID;
        private Long accountID;
        private RSVPStatus status;
        private String qrCodeToken;
        private List<Integer> newlyAwardedBadges;

        public RSVP(Long id, Long eventID, Long accountID, RSVPStatus status, String qrCodeToken) {
                this.id = id;
                this.eventID = eventID;
                this.accountID = accountID;
                this.status = status;
                this.qrCodeToken = qrCodeToken;
        }

        // getters
        public Long getId() {
                return id;
        }

        public Long getEventID() {
                return eventID;
        }

        public Long getAccountID() {
                return accountID;
        }

        public RSVPStatus getStatus() {
                return status;
        }

        public String getQrCodeToken() {
                return qrCodeToken;
        }

        public List<Integer> getNewlyAwardedBadges() {
                return newlyAwardedBadges;
        }

        // setters
        public void setNewlyAwardedBadges(List<Integer> newlyAwardedBadges) {
                this.newlyAwardedBadges = newlyAwardedBadges;
        }
}
