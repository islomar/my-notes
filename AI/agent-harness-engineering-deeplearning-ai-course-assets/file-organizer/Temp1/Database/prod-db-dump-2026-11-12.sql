-- PostgreSQL database dump
-- Dumped from database version 16.4
-- Started on 2026-11-12 02:00:01 UTC

SET client_encoding = 'UTF8';

CREATE TABLE public.users (
    id integer PRIMARY KEY,
    first_name text NOT NULL,
    last_name text NOT NULL,
    email text UNIQUE NOT NULL,
    plan text NOT NULL,
    created_at date NOT NULL
);

CREATE TABLE public.todos (
    id serial PRIMARY KEY,
    user_id integer REFERENCES public.users(id),
    title text NOT NULL,
    done boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

INSERT INTO public.users VALUES (1000, 'Ivy', 'Rossi', 'ivy.rossi69@example.com', 'pro', '2024-07-13');
INSERT INTO public.users VALUES (1001, 'Ethan', 'Lopez', 'ethan.lopez36@example.com', 'pro', '2024-07-06');
INSERT INTO public.users VALUES (1002, 'Ivy', 'Garcia', 'ivy.garcia71@example.com', 'free', '2025-03-29');
INSERT INTO public.users VALUES (1003, 'Liam', 'Jensen', 'liam.jensen12@example.com', 'free', '2024-01-16');
INSERT INTO public.users VALUES (1004, 'Zoe', 'Lopez', 'zoe.lopez62@example.com', 'free', '2025-05-12');
INSERT INTO public.users VALUES (1005, 'Mateo', 'Nguyen', 'mateo.nguyen49@example.com', 'free', '2024-06-17');
INSERT INTO public.users VALUES (1006, 'Mateo', 'Haddad', 'mateo.haddad37@example.com', 'pro', '2025-04-10');
INSERT INTO public.users VALUES (1007, 'Elena', 'Ahmed', 'elena.ahmed25@example.com', 'pro', '2024-06-07');
INSERT INTO public.users VALUES (1008, 'Lucas', 'Nguyen', 'lucas.nguyen95@example.com', 'team', '2025-08-16');
INSERT INTO public.users VALUES (1009, 'Liam', 'Brown', 'liam.brown7@example.com', 'team', '2024-02-28');
INSERT INTO public.users VALUES (1010, 'Nina', 'Cohen', 'nina.cohen21@example.com', 'free', '2025-06-27');
INSERT INTO public.users VALUES (1011, 'Raj', 'Garcia', 'raj.garcia9@example.com', 'team', '2024-07-09');
INSERT INTO public.users VALUES (1012, 'Noah', 'Müller', 'noah.muller16@example.com', 'team', '2025-02-17');
INSERT INTO public.users VALUES (1013, 'Ivy', 'Moore', 'ivy.moore6@example.com', 'team', '2025-08-31');
INSERT INTO public.users VALUES (1014, 'Noah', 'Lopez', 'noah.lopez75@example.com', 'team', '2025-11-04');
INSERT INTO public.users VALUES (1015, 'Raj', 'Brown', 'raj.brown27@example.com', 'team', '2024-09-24');
INSERT INTO public.users VALUES (1016, 'Chen', 'Müller', 'chen.muller51@example.com', 'free', '2024-09-28');
INSERT INTO public.users VALUES (1017, 'Priya', 'Reyes', 'priya.reyes97@example.com', 'free', '2024-11-19');
INSERT INTO public.users VALUES (1018, 'Ava', 'Reyes', 'ava.reyes73@example.com', 'free', '2025-09-28');
INSERT INTO public.users VALUES (1019, 'Noah', 'Jensen', 'noah.jensen65@example.com', 'pro', '2024-08-06');
INSERT INTO public.users VALUES (1020, 'Ethan', 'Kowalski', 'ethan.kowalski32@example.com', 'pro', '2024-03-11');
INSERT INTO public.users VALUES (1021, 'Priya', 'Okafor', 'priya.okafor70@example.com', 'team', '2025-03-24');
INSERT INTO public.users VALUES (1022, 'Priya', 'Ivanova', 'priya.ivanova68@example.com', 'free', '2025-10-31');
INSERT INTO public.users VALUES (1023, 'Elena', 'Silva', 'elena.silva14@example.com', 'free', '2025-11-10');
INSERT INTO public.users VALUES (1024, 'Omar', 'Kim', 'omar.kim96@example.com', 'team', '2024-04-19');
INSERT INTO public.users VALUES (1025, 'Ethan', 'Haddad', 'ethan.haddad78@example.com', 'free', '2024-10-15');
INSERT INTO public.users VALUES (1026, 'Chen', 'Rossi', 'chen.rossi34@example.com', 'team', '2025-10-11');
INSERT INTO public.users VALUES (1027, 'Nina', 'Haddad', 'nina.haddad12@example.com', 'team', '2024-02-22');
INSERT INTO public.users VALUES (1028, 'Hana', 'Haddad', 'hana.haddad1@example.com', 'pro', '2024-02-15');
INSERT INTO public.users VALUES (1029, 'Ethan', 'Haddad', 'ethan.haddad95@example.com', 'pro', '2024-06-14');
INSERT INTO public.users VALUES (1030, 'Elena', 'Lopez', 'elena.lopez2@example.com', 'free', '2025-07-28');
INSERT INTO public.users VALUES (1031, 'Noah', 'Smith', 'noah.smith5@example.com', 'pro', '2025-07-12');
INSERT INTO public.users VALUES (1032, 'Sam', 'Jensen', 'sam.jensen56@example.com', 'free', '2024-05-31');
INSERT INTO public.users VALUES (1033, 'Liam', 'Silva', 'liam.silva6@example.com', 'pro', '2025-01-08');
INSERT INTO public.users VALUES (1034, 'Lucas', 'Müller', 'lucas.muller46@example.com', 'team', '2024-04-15');
INSERT INTO public.users VALUES (1035, 'Hana', 'Ivanova', 'hana.ivanova31@example.com', 'free', '2024-06-07');
INSERT INTO public.users VALUES (1036, 'Zoe', 'Lopez', 'zoe.lopez23@example.com', 'team', '2024-01-26');
INSERT INTO public.users VALUES (1037, 'Chen', 'Lopez', 'chen.lopez35@example.com', 'free', '2024-09-11');
INSERT INTO public.users VALUES (1038, 'Mia', 'Tanaka', 'mia.tanaka61@example.com', 'free', '2024-02-09');
INSERT INTO public.users VALUES (1039, 'Lucas', 'Reyes', 'lucas.reyes40@example.com', 'free', '2024-12-24');
INSERT INTO public.users VALUES (1040, 'Ivy', 'Patel', 'ivy.patel25@example.com', 'pro', '2025-11-06');
INSERT INTO public.users VALUES (1041, 'Chen', 'Haddad', 'chen.haddad99@example.com', 'pro', '2024-03-12');
INSERT INTO public.users VALUES (1042, 'Sofia', 'Cohen', 'sofia.cohen87@example.com', 'team', '2025-02-13');
INSERT INTO public.users VALUES (1043, 'Chen', 'Patel', 'chen.patel34@example.com', 'free', '2024-04-28');
INSERT INTO public.users VALUES (1044, 'Sam', 'Haddad', 'sam.haddad14@example.com', 'team', '2024-02-09');
INSERT INTO public.users VALUES (1045, 'Hana', 'Kowalski', 'hana.kowalski56@example.com', 'team', '2024-11-17');
INSERT INTO public.users VALUES (1046, 'Raj', 'Kim', 'raj.kim74@example.com', 'free', '2025-01-29');
INSERT INTO public.users VALUES (1047, 'Omar', 'Nguyen', 'omar.nguyen1@example.com', 'team', '2025-03-22');
INSERT INTO public.users VALUES (1048, 'Elena', 'Rossi', 'elena.rossi56@example.com', 'free', '2025-01-07');
INSERT INTO public.users VALUES (1049, 'Chen', 'Ivanova', 'chen.ivanova85@example.com', 'free', '2024-11-17');

INSERT INTO public.todos (user_id, title, done) VALUES (1046, 'Upgrade to Node 22', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1042, 'Plan Q1 roadmap', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1025, 'Upgrade to Node 22', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1012, 'Plan Q1 roadmap', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1043, 'Update README', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1025, 'Fix login redirect', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1018, 'Review PR #214', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1037, 'Rotate API keys', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1028, 'Fix flaky CI job', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1032, 'Fix flaky CI job', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1042, 'Write tests for auth', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1032, 'Rotate API keys', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1048, 'Review PR #214', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1014, 'Review PR #214', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1001, 'Fix login redirect', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1030, 'Write tests for auth', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1026, 'Review PR #214', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1031, 'Plan Q1 roadmap', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1009, 'Fix login redirect', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1049, 'Plan Q1 roadmap', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1011, 'Fix flaky CI job', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1035, 'Review PR #214', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1029, 'Update README', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1042, 'Rotate API keys', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1039, 'Plan Q1 roadmap', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1010, 'Fix flaky CI job', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1016, 'Review PR #214', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1049, 'Fix flaky CI job', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1017, 'Fix flaky CI job', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1045, 'Upgrade to Node 22', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1017, 'Rotate API keys', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1034, 'Write tests for auth', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1009, 'Review PR #214', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1044, 'Update README', true);
INSERT INTO public.todos (user_id, title, done) VALUES (1004, 'Plan Q1 roadmap', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1021, 'Fix flaky CI job', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1003, 'Review PR #214', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1024, 'Fix login redirect', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1030, 'Fix login redirect', false);
INSERT INTO public.todos (user_id, title, done) VALUES (1019, 'Plan Q1 roadmap', false);

-- Completed on 2026-11-12 02:00:03 UTC
-- PostgreSQL database dump complete
