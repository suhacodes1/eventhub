package au.edu.rmit.sept.webapp.models;

// changed record to class - need awards to e changed constantly
public class Badge {
    private Long id;
    private String name;
    private String description;
    private String criteria;
    private boolean earned;
    private String awardedDate;

    public boolean isEarned() {
        return earned;
    }

    public void setEarned(boolean earned) {
        this.earned = earned;
    }

    public String getAwardedDate() {
        return awardedDate;
    }

    public void setAwardedDate(String awardedDate) {
        this.awardedDate = awardedDate;
    }

    public Badge(Long id, String name, String description, String criteria) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.criteria = criteria;
    }

    public Badge(String name, String description, String criteria) {
        this(null, name, description, criteria);
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public String getCriteria() {
        return criteria;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setCriteria(String criteria) {
        this.criteria = criteria;
    }
}
