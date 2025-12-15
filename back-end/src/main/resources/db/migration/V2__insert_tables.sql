
INSERT INTO Accounts (Name, Email, PasswordHash, Role, Active, JoinedDate) VALUES
('Ben', 'ben@rmit.com', '$2a$12$lzKaCfr0nzprCC2KEpFUJ.hBAUQTGejkA9U2.bv7LRU6iQoTJoZYC', 'ORGANISER', TRUE, CURRENT_TIMESTAMP),
('Kerry', 'kerry@rmit.com', '$2a$12$OJGTgFnyQ8VTyz33F6jiGerZfsUKP0jSvxVM1o2ctrUzF6HHVLBC.', 'ORGANISER', TRUE, CURRENT_TIMESTAMP),
('Suha', 'suha@rmit.com', '$2a$12$DYlzezz8A7znPSisaXHrVOLspyZvjAKnH3JLf5Mz.zdjP7UNAY9Ae', 'STUDENT', TRUE, CURRENT_TIMESTAMP),
('Shrish', 'shrish@rmit.com', '$2a$12$W7zK8r9npiZbhElHPCVWVuYoQEomvbxi.udKEe5gEDEracIkOLM/S', 'ADMIN', TRUE, CURRENT_TIMESTAMP),
('Farhan', 'farhan@rmit.com', '$2a$12$2fdsLY/K0h9dVXuGuXK3Ee/XnuuovtCza/jUTt9z5gaQ5mNm/1wQ6', 'STUDENT', TRUE, CURRENT_TIMESTAMP),
('Nathan', 'nathan@rmit.com', '$2a$12$eP.3LjNQ0P5XMY6.4hyPU.f51NAHofwZPPuHjbTXdhkny51sa3sZ.', 'ADMIN', TRUE, CURRENT_TIMESTAMP);

INSERT INTO Events 
(CreatedBy, Title, Description, Status, StartTime, EndTime, CreatedTime, Location, Category, Capacity, Price, Latitude, Longitude) VALUES

(1,'A Small Look into Computers',
'Guest lecture by Prof. Euler exploring groundbreaking developments in nano-computing. 
This session will dive into the cutting-edge research being conducted in the field of miniature processors,
 quantum-inspired logic, and bio-integrated chips. Attendees will gain insights into how computers are becoming smaller, 
 faster, and more energy-efficient, while also learning about the ethical challenges of mass adoption. 
 Expect a blend of technical depth and accessible explanations suitable for both seasoned engineers and curious newcomers.',
 'COMPLETED','2025-10-03 10:00:00','2025-10-03 12:00:00','2025-09-03 14:00:00',
 'RMIT Building 80, Level 2 Room 7 (Lecture Theatre)','Technology',120, 10.00,-37.8081,144.9629),

(1,'Do Computers Really Work?',
 'A practical and accessible talk that demystifies the inner workings of modern computers. 
 Starting from the basic logic gates that drive computation, the session will build up to complete systems and their
  real-world applications. The speaker will guide attendees through practical demonstrations of how software interacts with hardware,
   why binary is the universal language of machines, and how all this connects to the devices we use every day. 
 Perfect for students seeking to strengthen their foundational knowledge of computing systems.',
 'COMPLETED','2025-08-30 10:00:00','2025-08-30 12:00:00','2025-08-01 14:00:00',
 'RMIT Building 56, Level 4 Room 81 (Lecture Theatre)','Technology',80, 10.00,-37.8050,144.9655),

(1,'The Function Gala',
 'An extravagant evening celebrating the art and science of Functional Programming. Guests will explore topics ranging from lambda calculus
  and immutability to real-world applications in data science and finance. The event combines technical workshops with live coding demonstrations,
   panel discussions, and networking opportunities. Whether you are a seasoned developer or curious student, the Gala will provide both inspiration
    and practical skills to apply in your 
 career. Expect a night of code, creativity, and community.',
 'UPCOMING','2025-12-24 19:00:00','2025-12-24 23:00:00','2025-08-30 14:00:00',
 'RMIT Building 16 (Storey Hall)','Social',250, 25.00,-37.8090,144.9640),

(2,'How to Break the Ice',
'A climate awareness seminar addressing both environmental and social “ice-breaking” challenges. The first half of the seminar will highlight the
 urgent need to reduce carbon emissions in polar regions and the devastating impact of melting ice caps. The second half will shift toward practical 
 social strategies for engaging communities, “breaking the ice” in conversations about sustainability, and fostering collaboration across industries.
  Attendees will leave with a strong understanding of 
the science, policy, and interpersonal skills needed to make a difference.',
 'UPCOMING','2025-11-13 09:00:00','2025-11-13 11:00:00','2025-09-02 14:00:00',
 'RMIT Building 80, Level 2 Room 7 (Lecture Theatre)','Environment',200, 5.00,-37.8081,144.9629),

(2,'Anti-STEM March',
'A peaceful city-wide sit-in and march beginning at City Square. The demonstration aims to question inequities in the current STEM education
 system and call for more accessible pathways for underrepresented groups. Participants will hear from activists, educators, and students sharing 
 their stories and perspectives. The march will conclude with speeches at Parliament House, accompanied by music and performances from local artists.
  Organisers emphasize a non-violent, 
family-friendly event intended to amplify voices and spark constructive dialogue.',
 'UPCOMING','2025-10-12 11:00:00','2025-10-12 15:00:00','2025-09-29 14:00:00',
 'RMIT Building - Start at City Square','Activism',500, 0.00,-37.8084,144.9642),

(2,'AI in Everyday Life',
'A showcase event highlighting the profound ways artificial intelligence is transforming industries.
 The session will feature case studies from healthcare, finance, education, and creative arts, demonstrating how AI tools are reshaping workflows,
  improving efficiency, and raising new ethical questions. Attendees will also get to experience live demos of AI-powered applications and hear 
  from experts about the future of responsible innovation. Whether you are an AI enthusiast or a cautious skeptic, this event offers a balanced 
  perspective on opportunities and risks.',
 'UPCOMING','2025-10-20 14:00:00','2025-10-20 17:00:00','2025-09-10 14:00:00',
 'RMIT Building 12, Level 8 Room 2 (Lecture Theatre)','Technology',180, 15.00,-37.8076,144.9639),

(1,'Sustainable Melbourne',
 'A collaborative event between RMIT and the Melbourne City Council focusing on creating a greener urban future. The program will 
 include keynote addresses from sustainability experts, interactive workshops on renewable energy and waste management, and a panel
  discussion on balancing economic growth with environmental responsibility. Community groups and local businesses will
   showcase their innovative projects, and attendees will have the opportunity to network with leaders driving Melbourne’s 
 green initiatives.',
 'UPCOMING','2025-11-05 09:30:00','2025-11-05 15:00:00','2025-09-05 10:00:00',
 'Alumni Courtyard - RMIT University','Environment',300, 0.00,-37.8079,144.9657),

(1,'Women in Tech Panel',
 'A powerful and inspiring panel discussion showcasing female leaders across software engineering, product design,
  and tech entrepreneurship. Panelists will share their career journeys, the challenges they faced, and how they continue to pave
   the way for future generations. Attendees will gain valuable advice on mentorship, leadership, and navigating gender biases in the workplace.
    This session will conclude with an open Q&A and networking
  session to foster new connections and support networks.',
 'UPCOMING','2025-10-25 13:00:00','2025-10-25 16:00:00','2025-09-07 11:00:00',
 'RMIT Building 16 (Storey Hall)','Diversity',200, 0.00,-37.8090,144.9640);



INSERT INTO Tags(Name) VALUES
('STEM'),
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


INSERT INTO EventTags(EventID, TagID) VALUES
(1,1),(1,2),         
(2,2),                
(3,4),(3,8),          
(4,11),(4,3),        
(5,1),(5,7),(5,5),      
(6,10),(6,1),          
(7,11),(7,5),           
(8,12),(8,1); 

INSERT INTO Badges (Name, Description, Criteria) VALUES
('First-Timer', 'Awarded for attending your first event', 'RSVP or check-in once'),
('Frequent Attendee', 'Awarded for attending 5 events', 'Attend 5 events'),
('Event Enthusiast', 'Awarded for attending 10+ events', 'Attend 10 events'),
('Reviewer', 'Awarded for submitting event feedback', 'Submit a feedback form');





INSERT INTO Feedback(AccountID, EventID, Rating, Comment, CreatedTime) VALUES
(4,3,6,'Fun and Insightful. I hope the organisers put on more of this sort of event','2025-08-30 11:21:32');
