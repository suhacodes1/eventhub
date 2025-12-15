-- insert missing categories as tags
INSERT INTO Tags (Name)
SELECT DISTINCT Category
FROM Events
WHERE Category IS NOT NULL
  AND Category NOT IN (SELECT Name FROM Tags);

-- link events to tags via EventTags
INSERT INTO EventTags (EventID, TagID)
SELECT e.ID, t.ID
FROM Events e
JOIN Tags t ON e.Category = t.Name
WHERE e.Category IS NOT NULL;

-- remove the category column
ALTER TABLE Events DROP COLUMN Category;

-- uniquenesss
ALTER TABLE Tags ADD CONSTRAINT uq_tag_name UNIQUE (Name);

-- add date of rsvp 
ALTER TABLE RSVPs ADD COLUMN CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
