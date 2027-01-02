INSERT INTO users (name, email)
VALUES ('Aruzhan', 'aruzhan@example.com');

INSERT INTO subjects (name, description)
VALUES
    ('Web Backend', 'Node.js and PostgreSQL'),
    ('NoSQL', 'MongoDB databases'),
    ('Game Development', 'Game programming');

    INSERT INTO tasks (name, user_id, subject_id, date, completed)
VALUES
    ('Complete Assignment 3', 1, 1, '2027-01-03', FALSE),
    ('Review MongoDB queries', 1, 2, '2027-01-04', TRUE),
    ('Create game prototype', 1, 3, '2027-01-05', FALSE);