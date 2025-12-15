--  Remove longitude/latitude columns
ALTER TABLE Events DROP COLUMN Latitude;
ALTER TABLE Events DROP COLUMN Longitude;
--  Add the new RoomDetails column
ALTER TABLE Events ADD RoomDetails VARCHAR(255);
 
--  Update existing rows so they don’t break!!
UPDATE Events
SET RoomDetails = 'TBD'
WHERE RoomDetails IS NULL;
 
 
DELETE FROM Events;
 
INSERT INTO Events
(CreatedBy, Title, Description, Status, StartTime, EndTime, CreatedTime, Location, RoomDetails, Category, Capacity, Price)
VALUES
(1,'A Small Look into Computers',
'Guest lecture by Prof. Euler exploring groundbreaking developments in nano-computing.
This session will dive into the cutting-edge research being conducted in the field of miniature processors,
quantum-inspired logic, and bio-integrated chips. Attendees will gain insights into how computers are becoming smaller,
faster, and more energy-efficient, while also learning about the ethical challenges of mass adoption.
Expect a blend of technical depth and accessible explanations suitable for both seasoned engineers and curious newcomers.',
'COMPLETED','2025-10-03 10:00:00','2025-10-03 12:00:00','2025-09-03 14:00:00',
'RMIT Building 80 435-457 Swanston St, Melbourne VIC 3000','Level 2 Room 7 (Lecture Theatre)','Technology',120, 10.00),
(1,'Do Computers Really Work?',
'A practical and accessible talk that demystifies the inner workings of modern computers.
Starting from the basic logic gates that drive computation, the session will build up to complete systems and their
real-world applications. The speaker will guide attendees through practical demonstrations of how software interacts with hardware,
why binary is the universal language of machines, and how all this connects to the devices we use every day.
Perfect for students seeking to strengthen their foundational knowledge of computing systems.',
'COMPLETED','2025-08-30 10:00:00','2025-08-30 12:00:00','2025-08-01 14:00:00',
'RMIT Building 56 115 Queensberry St, Carlton VIC 3053','Level 4 Room 81 (Lecture Theatre)','Technology',80, 10.00),
(1,'The Function Gala',
'An extravagant evening celebrating the art and science of Functional Programming. Guests will explore topics ranging from lambda calculus
and immutability to real-world applications in data science and finance. The event combines technical workshops with live coding demonstrations,
panel discussions, and networking opportunities. Whether you are a seasoned developer or curious student, the Gala will provide both inspiration
and practical skills to apply in your career. Expect a night of code, creativity, and community.',
'UPCOMING','2025-12-24 19:00:00','2025-12-24 23:00:00','2025-08-30 14:00:00',
'RMIT Building 16 336/348 Swanston St, Melbourne VIC 3000','Storey Hall','Social',250, 25.00),
(2,'How to Break the Ice',
'A climate awareness seminar addressing both environmental and social “ice-breaking” challenges. The first half of the seminar will highlight the
urgent need to reduce carbon emissions in polar regions and the devastating impact of melting ice caps. The second half will shift toward practical
social strategies for engaging communities, “breaking the ice” in conversations about sustainability, and fostering collaboration across industries.
Attendees will leave with a strong understanding of the science, policy, and interpersonal skills needed to make a difference.',
'UPCOMING','2025-11-13 09:00:00','2025-11-13 11:00:00','2025-09-02 14:00:00',
'RMIT Building 80 435-457 Swanston St, Melbourne VIC 3000','Level 2 Room 7 (Lecture Theatre)','Environment',200, 5.00),
(2,'Anti-STEM March',
'A peaceful city-wide sit-in and march beginning at City Square. The demonstration aims to question inequities in the current STEM education
system and call for more accessible pathways for underrepresented groups. Participants will hear from activists, educators, and students sharing
their stories and perspectives. The march will conclude with speeches at Parliament House, accompanied by music and performances from local artists.
Organisers emphasize a non-violent, family-friendly event intended to amplify voices and spark constructive dialogue.',
'UPCOMING','2025-10-12 11:00:00','2025-10-12 15:00:00','2025-09-29 14:00:00',
'City Square Melbourne VIC 3000','Start at City Square','Activism',500, 0.00),
(2,'AI in Everyday Life',
$$A showcase event highlighting the profound ways artificial intelligence is transforming industries. The session will feature case studies from healthcare, finance, education, and creative arts, demonstrating how AI tools are reshaping workflows, improving efficiency, and raising new ethical questions. Attendees will also get to experience live demos of AI-powered applications and hear from experts about the future of responsible innovation. Whether you are an AI enthusiast or a cautious skeptic, this event offers a balanced perspective on opportunities and risks.$$,
'UPCOMING','2025-10-20 14:00:00','2025-10-20 17:00:00','2025-09-10 14:00:00',
'RMIT Building 12 402 Swanston St, Melbourne VIC 3000','Level 8 Room 2 (Lecture Theatre)','Technology',180, 15.00),
(1,'Sustainable Melbourne',
'A collaborative event between RMIT and the Melbourne City Council focusing on creating a greener urban future. The program will
include keynote addresses from sustainability experts, interactive workshops on renewable energy and waste management, and a panel
discussion on balancing economic growth with environmental responsibility. Community groups and local businesses will
showcase their innovative projects, and attendees will have the opportunity to network with leaders driving Melbourne’s
green initiatives.',
'UPCOMING','2025-11-05 09:30:00','2025-11-05 15:00:00','2025-09-05 10:00:00',
'Alumni Courtyard - RMIT University 377 Russell St, Melbourne VIC 3000','Courtyard','Environment',300, 0.00),
(1,'Women in Tech Panel',
'A powerful and inspiring panel discussion showcasing female leaders across software engineering, product design,
and tech entrepreneurship. Panelists will share their career journeys, the challenges they faced, and how they continue to pave
the way for future generations. Attendees will gain valuable advice on mentorship, leadership, and navigating gender biases in the workplace.
This session will conclude with an open Q&A and networking session to foster new connections and support networks.',
'UPCOMING','2025-10-25 13:00:00','2025-10-25 16:00:00','2025-09-07 11:00:00',
'RMIT Building 16 336/348 Swanston St, Melbourne VIC 3000','Storey Hall','Diversity',200, 0.00);