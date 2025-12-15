package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Tag;

import java.util.List;

public interface TagService {
    // gets all tags
    List<Tag> getAllTags();

    // creates tags
    Tag createTag(String name);

}
