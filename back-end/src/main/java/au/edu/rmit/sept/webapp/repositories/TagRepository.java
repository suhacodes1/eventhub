package au.edu.rmit.sept.webapp.repositories;

import au.edu.rmit.sept.webapp.models.Tag;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TagRepository {
    // finds all tags
    List<Tag> findAll();

    // create tags
    Tag create(String name);

}
