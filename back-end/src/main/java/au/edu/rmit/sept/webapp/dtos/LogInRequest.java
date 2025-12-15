package au.edu.rmit.sept.webapp.dtos;

public record LogInRequest(
        String email,
        String password) {
}
