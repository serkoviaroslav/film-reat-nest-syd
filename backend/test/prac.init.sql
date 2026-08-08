-- Пользователь и база для проекта Film!
-- (пропустите блок ниже, если пользователь/база уже созданы через docker-compose)
DO
$$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'exampleuser') THEN
    CREATE ROLE exampleuser WITH LOGIN PASSWORD 'examplepass';
  END IF;
END
$$;

-- gen_random_uuid() встроена в ядро с Postgres 13; для более старых версий
-- нужно расширение pgcrypto.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS films (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rating REAL NOT NULL,
  director VARCHAR NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  image VARCHAR NOT NULL,
  cover VARCHAR NOT NULL,
  title VARCHAR NOT NULL,
  about TEXT NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daytime TIMESTAMPTZ NOT NULL,
  hall INT NOT NULL,
  rows INT NOT NULL,
  seats INT NOT NULL,
  price INT NOT NULL,
  taken TEXT[] NOT NULL DEFAULT '{}',
  film_id UUID NOT NULL REFERENCES films (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_schedule_film_id ON schedule (film_id);

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO exampleuser;
