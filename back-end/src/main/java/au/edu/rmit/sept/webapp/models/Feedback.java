package au.edu.rmit.sept.webapp.models;

import java.time.LocalDateTime;

// changed record to class - need to be able to be changed just incase 
public class Feedback {
        private Long id;
        private Long eventId;
        private Long accountId;
        private int rating;
        private String comment;
        private LocalDateTime createdAt;

        public Feedback(Long id, Long eventId, Long accountId, int rating, String comment, LocalDateTime createdAt) {
                this.id = id;
                this.eventId = eventId;
                this.accountId = accountId;
                this.rating = rating;
                this.comment = comment;
                this.createdAt = createdAt;
        }

        // constructor without id for saving
        public Feedback(Long eventId, Long accountId, int rating, String comment) {
                this(null, eventId, accountId, rating, comment, LocalDateTime.now());
        }

        public Long getId() {
                return id;
        }

        public Long getEventId() {
                return eventId;
        }

        public Long getAccountId() {
                return accountId;
        }

        public int getRating() {
                return rating;
        }

        public String getComment() {
                return comment;
        }

        public LocalDateTime getCreatedAt() {
                return createdAt;
        }

        public void setId(Long id) {
                this.id = id;
        }

        public void setEventId(Long eventId) {
                this.eventId = eventId;
        }

        public void setAccountId(Long accountId) {
                this.accountId = accountId;
        }

        public void setRating(int rating) {
                this.rating = rating;
        }

        public void setComment(String comment) {
                this.comment = comment;
        }

        public void setCreatedAt(LocalDateTime createdAt) {
                this.createdAt = createdAt;
        }
}
