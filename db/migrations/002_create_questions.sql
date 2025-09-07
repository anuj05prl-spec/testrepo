-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class integer NOT NULL,
  subject text NOT NULL,
  difficulty integer NOT NULL, -- 1 (easy) .. 5 (hard)
  question text NOT NULL,
  choices jsonb, -- optional array of choices
  answer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS questions_class_idx ON questions (class);
CREATE INDEX IF NOT EXISTS questions_subject_idx ON questions (subject);
CREATE INDEX IF NOT EXISTS questions_difficulty_idx ON questions (difficulty DESC);
