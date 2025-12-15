package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Notification;
import au.edu.rmit.sept.webapp.models.Event;

import java.util.List;

public interface NotificationService {

    List<Notification> getNotificationsForAccount(Long accountId);

    Notification createNotification(Long accountId, String type, String title, String body, Long eventId);

    void markAsRead(Long notificationId);

    void notifyUsersOfNewEvent(Event event);
}
