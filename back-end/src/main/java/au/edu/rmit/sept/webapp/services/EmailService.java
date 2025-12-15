package au.edu.rmit.sept.webapp.services;

import java.time.LocalDateTime;

public interface EmailService {
    void sendConfirmationEmail(String toEmail, String subject, String userName, String eventName, LocalDateTime eventDate, LocalDateTime eventTime, String eventLocation);

    void sendReminderEmail(String toEmail, String subject, String userName, String eventName, LocalDateTime eventDate, LocalDateTime eventTime, String eventLocation);
}



