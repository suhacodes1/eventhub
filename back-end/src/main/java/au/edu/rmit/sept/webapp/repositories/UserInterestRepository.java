package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.UserInterest;

import java.util.List;

public interface UserInterestRepository {
    List<UserInterest> findByAccountId(Long accountId);

    void deleteByAccountId(Long accountId);

    void save(Long accountId, Long interestId);
}
