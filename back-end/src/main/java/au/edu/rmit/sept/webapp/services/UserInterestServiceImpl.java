package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.UserInterest;
import au.edu.rmit.sept.webapp.repositories.UserInterestRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserInterestServiceImpl implements UserInterestService {

    private final UserInterestRepository repository;

    public UserInterestServiceImpl(UserInterestRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<UserInterest> getUserInterests(Long accountId) {
        return repository.findByAccountId(accountId);
    }

    @Override
    public List<UserInterest> updateUserInterests(Long accountId, List<Long> interestIds) {
        repository.deleteByAccountId(accountId);

        interestIds.forEach(interestId -> repository.save(accountId, interestId));

        // return the new list
        return interestIds.stream()
                .map(interestId -> new UserInterest(accountId, interestId))
                .collect(Collectors.toList());
    }
}
