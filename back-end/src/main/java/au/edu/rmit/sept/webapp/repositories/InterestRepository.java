package au.edu.rmit.sept.webapp.repositories;

import java.util.List;
import java.util.Map;

public interface InterestRepository {
    List<Map<String, Object>> findAll();
}
