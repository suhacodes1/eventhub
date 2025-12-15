package au.edu.rmit.sept.webapp;

import au.edu.rmit.sept.webapp.models.Event;
import au.edu.rmit.sept.webapp.models.Notification;
import au.edu.rmit.sept.webapp.models.enums.EventStatus;
import au.edu.rmit.sept.webapp.repositories.NotificationRepository;
import au.edu.rmit.sept.webapp.services.NotificationServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTests {

    @Mock
    private NotificationRepository repository;

    private NotificationServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new NotificationServiceImpl(repository);
    }

    @Test
    void getNotificationsForAccount_returnsRepositoryResult() {
        Long accountId = 10L;
        List<Notification> notifications = List.of(
                new Notification(1L, accountId, "TYPE", "title", "body", 5L, false, LocalDateTime.of(2025, 1, 1, 10, 0))
        );
        when(repository.findByAccountId(accountId)).thenReturn(notifications);

        List<Notification> result = service.getNotificationsForAccount(accountId);

        assertThat(result).isEqualTo(notifications);
        verify(repository).findByAccountId(accountId);
    }

    @Test
    void createNotification_delegatesToRepository() {
        Notification expected = new Notification(2L, 11L, "ALERT", "Alert", "Body", 6L, false, LocalDateTime.of(2025, 2, 2, 9, 30));
        when(repository.create(11L, "ALERT", "Alert", "Body", 6L)).thenReturn(expected);

        Notification result = service.createNotification(11L, "ALERT", "Alert", "Body", 6L);

        assertThat(result).isEqualTo(expected);
        verify(repository).create(11L, "ALERT", "Alert", "Body", 6L);
    }

    @Test
    void markAsRead_callsRepository() {
        service.markAsRead(99L);

        verify(repository).markAsRead(99L);
    }

    @Test
    void notifyUsersOfNewEvent_doesNothingWhenEventNull() {
        service.notifyUsersOfNewEvent(null);

        verifyNoInteractions(repository);
    }

    @Test
    void notifyUsersOfNewEvent_createsNotificationForAllAccounts() {
        Event event = new Event(
                42L,
                7L,
                "Tech Talk",
                "Deep dive into Spring testing.",
                EventStatus.UPCOMING,
                LocalDateTime.of(2025, 3, 14, 9, 30),
                LocalDateTime.of(2025, 3, 14, 11, 0),
                LocalDateTime.of(2025, 1, 10, 8, 0),
                "Room 101",
                "Level 1",
                50,
                BigDecimal.ZERO,
                List.of("tech", "spring"),
                "CSIRO"
        );

        service.notifyUsersOfNewEvent(event);

        ArgumentCaptor<String> titleCaptor = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<String> bodyCaptor = ArgumentCaptor.forClass(String.class);
        verify(repository).createEventNotificationsForAllAccounts(eq("NEW_EVENT"), titleCaptor.capture(), bodyCaptor.capture(), eq(event.id()));

        assertThat(titleCaptor.getValue()).isEqualTo("New Event: Tech Talk");
        assertThat(bodyCaptor.getValue())
                .contains("Tech Talk")
                .contains("starts 14 Mar 2025 09:30")
                .contains("at Room 101")
                .contains("Deep dive into Spring testing.");
    }
}
