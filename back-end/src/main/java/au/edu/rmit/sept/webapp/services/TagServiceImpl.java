package au.edu.rmit.sept.webapp.services;

import au.edu.rmit.sept.webapp.models.Tag;
import au.edu.rmit.sept.webapp.repositories.TagRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TagServiceImpl implements TagService {

    private final TagRepository repo;

    public TagServiceImpl(TagRepository repo) {
        this.repo = repo;
    }

    // gets all tags
    @Override
    public List<Tag> getAllTags() {
        return repo.findAll();
    }

    // creates tags
    @Override
    public Tag createTag(String name) {
        return repo.create(name);
    }
}
