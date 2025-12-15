package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Notification;

import java.util.List;

public interface NotificationRepository {

    List<Notification> findByAccountId(Long accountId);

    Notification create(Long accountId, String type, String title, String body, Long eventId);

    void markAsRead(Long notificationId);

    void createEventNotificationsForAllAccounts(String type, String title, String body, Long eventId);
}
