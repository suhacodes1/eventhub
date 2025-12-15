package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.UserInterest;
import java.util.List;

public interface UserInterestService {
    List<UserInterest> getUserInterests(Long accountId);

    List<UserInterest> updateUserInterests(Long accountId, List<Long> interestIds);
}
