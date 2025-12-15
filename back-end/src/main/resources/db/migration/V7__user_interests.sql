CREATE TABLE IF NOT EXISTS user_interests (
    id BIGSERIAL PRIMARY KEY,
    account_id INT NOT NULL,
    interest VARCHAR(100) NOT NULL,
    FOREIGN KEY (account_id) REFERENCES Accounts(ID) ON DELETE CASCADE
);

INSERT INTO interests (name) VALUES
('STEM'),
('Activism'),
('Computers'),
('Culture'),
('Functional Programming'),
('Arts'),
('Black-Tie'),
('March'),
('Social'),
('Music'),
('Technology'),  
('Environment'), 
('Diversity');

