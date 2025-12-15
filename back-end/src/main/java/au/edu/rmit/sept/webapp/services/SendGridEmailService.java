package au.edu.rmit.sept.webapp.services;

import com.sendgrid.Method;
import com.sendgrid.Request;
import com.sendgrid.SendGrid;
import com.sendgrid.helpers.mail.Mail;
import com.sendgrid.helpers.mail.objects.Email;
import com.sendgrid.helpers.mail.objects.Personalization;
import com.sendgrid.Response;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
public class SendGridEmailService implements EmailService {

    private final String apiKey;

    public SendGridEmailService(@Value("${SENDGRID_API_KEY}") String apiKey) {
        this.apiKey = apiKey;
    }

    @Override
    public void sendConfirmationEmail(String toEmail, String subject, String userName, String eventName, LocalDateTime eventDate, LocalDateTime eventTime, String eventLocation) {
        try {
            Email from = new Email("eventhubp04@gmail.com");
            Email to = new Email(toEmail);
            // Build a Mail object using dynamic template
            Mail mail = new Mail();
            mail.setFrom(from);
            mail.setSubject(subject);
            mail.setTemplateId("d-5ab4bcb7da3f494db45397eb06eb7fb8");

            Personalization personalization = new Personalization();
            personalization.addTo(to);
            // template expects {{event_name}}
            personalization.addDynamicTemplateData("userName", userName);
            personalization.addDynamicTemplateData("eventName", eventName);
            personalization.addDynamicTemplateData("eventDate", formatLocalDateTimeToDateString(eventDate));
            personalization.addDynamicTemplateData("eventTime", formatLocalDateTimeToTimeString(eventTime));
            personalization.addDynamicTemplateData("eventLocation", eventLocation);

            mail.addPersonalization(personalization);

            SendGrid sg = new SendGrid(apiKey);
            Request request = new Request();
            request.setMethod(Method.POST);
            request.setEndpoint("mail/send");
            request.setBody(mail.build());
            Response response = sg.api(request);
            // System.out.println("Email sent successfully to " + toEmail); 
            // System.out.println(response.getBody());
            // System.out.println(response.getStatusCode());
        } catch (Exception e) {
            throw new RuntimeException("Failed to send email", e);
        }
    }

    @Override
    public void sendReminderEmail(String toEmail, String subject, String userName, String eventName, LocalDateTime eventDate, LocalDateTime eventTime, String eventLocation) {
        try {
            Email from = new Email("eventhubp04@gmail.com");
            Email to = new Email(toEmail);
            Mail mail = new Mail();
            mail.setFrom(from);
            mail.setTemplateId("d-5ffd361a5d7143a398b4caf1422da18b");

            Personalization personalization = new Personalization();
            personalization.addTo(to);
            personalization.addDynamicTemplateData("userName", userName);
            personalization.addDynamicTemplateData("eventName", eventName);
            personalization.addDynamicTemplateData("eventDate", formatLocalDateTimeToDateString(eventDate));
            personalization.addDynamicTemplateData("eventTime", formatLocalDateTimeToTimeString(eventTime));
            personalization.addDynamicTemplateData("eventLocation", eventLocation);
            mail.addPersonalization(personalization);

            SendGrid sg = new SendGrid(apiKey);
            Request request = new Request();
            request.setMethod(Method.POST);
            request.setEndpoint("mail/send");
            request.setBody(mail.build());
            Response response = sg.api(request);
            // System.out.println("Email reminder sent successfully to " + toEmail); 
            // System.out.println(response.getBody());
            // System.out.println(response.getStatusCode());
        } catch (Exception e) {
            throw new RuntimeException("Failed to send email", e);
        }
    }

    private String formatLocalDateTimeToDateString(LocalDateTime dateTime) {
        int monthOfYear = dateTime.getMonthValue();
        int dayOfMonth = dateTime.getDayOfMonth();
        int year = dateTime.getYear();
        String month = switch (monthOfYear) {
            case 1 -> "January";
            case 2 -> "February";
            case 3 -> "March";
            case 4 -> "April";
            case 5 -> "May";
            case 6 -> "June";
            case 7 -> "July";
            case 8 -> "August";
            case 9 -> "September";
            case 10 -> "October";
            case 11 -> "November";
            case 12 -> "December";
            default -> throw new IllegalArgumentException("Invalid month");
        };
        String day = switch (dayOfMonth) {
            case 1 -> "1st";
            case 2 -> "2nd";
            case 3 -> "3rd";
            default -> dayOfMonth + "th";
        };
        return day + " " + month + " " + year;
    }

    private String formatLocalDateTimeToTimeString(LocalDateTime dateTime) {
        int hour = dateTime.getHour();
        int minute = dateTime.getMinute();
        String minuteString = switch (minute) {
            case 0 -> "00";
            case 1 -> "01";
            case 2 -> "02";
            case 3 -> "03";
            case 4 -> "04";
            case 5 -> "05";
            case 6 -> "06";
            case 7 -> "07";
            case 8 -> "08";
            case 9 -> "09";
            default -> minute + "";
        };
        String ampm = hour < 12 ? "AM" : "PM";
        hour = hour % 12;
        if (hour == 0) {
            hour = 12;
        }
        return hour + ":" + minuteString + " " + ampm;
    }
}


