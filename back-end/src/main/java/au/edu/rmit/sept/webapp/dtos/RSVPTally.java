package au.edu.rmit.sept.webapp.dtos;

public record RSVPTally (
    Long eventID,
    Integer going,
    Integer cancelled
){};