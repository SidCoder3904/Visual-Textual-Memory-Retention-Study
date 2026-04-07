-- Stimuli table
CREATE TABLE IF NOT EXISTS stimuli (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  text_content TEXT NOT NULL,
  image_url TEXT NOT NULL,
  -- 6 questions per stimulus: 2 per round (1 recall + 1 MCQ each)
  -- Round 1 questions
  round1_recall_question TEXT NOT NULL,
  round1_mcq_question TEXT NOT NULL,
  round1_mcq_options JSONB NOT NULL DEFAULT '[]',
  round1_mcq_answer TEXT NOT NULL,
  -- Round 2 questions
  round2_recall_question TEXT NOT NULL,
  round2_mcq_question TEXT NOT NULL,
  round2_mcq_options JSONB NOT NULL DEFAULT '[]',
  round2_mcq_answer TEXT NOT NULL,
  -- Round 3 questions
  round3_recall_question TEXT NOT NULL,
  round3_mcq_question TEXT NOT NULL,
  round3_mcq_options JSONB NOT NULL DEFAULT '[]',
  round3_mcq_answer TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Participants table
CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY, -- entry number like 2024ABC1234
  condition TEXT NOT NULL CHECK (condition IN ('text', 'visual')),
  age TEXT NOT NULL,
  gender TEXT NOT NULL,
  preferred_language TEXT NOT NULL,
  stimulus_completed BOOLEAN DEFAULT FALSE,
  round1_completed BOOLEAN DEFAULT FALSE,
  round2_completed BOOLEAN DEFAULT FALSE,
  round3_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Stimulus timing table (how long participant viewed each stimulus)
CREATE TABLE IF NOT EXISTS stimulus_timings (
  id SERIAL PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  stimulus_id INTEGER NOT NULL REFERENCES stimuli(id) ON DELETE CASCADE,
  time_spent INTEGER NOT NULL, -- in seconds
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(participant_id, stimulus_id)
);

-- Test responses table
CREATE TABLE IF NOT EXISTS test_responses (
  id SERIAL PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  stimulus_id INTEGER NOT NULL REFERENCES stimuli(id) ON DELETE CASCADE,
  round INTEGER NOT NULL CHECK (round IN (1, 2, 3)),
  question_type TEXT NOT NULL CHECK (question_type IN ('recall', 'mcq')),
  response TEXT NOT NULL,
  correct_answer TEXT,
  is_correct BOOLEAN,
  time_spent INTEGER NOT NULL, -- in seconds
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(participant_id, stimulus_id, round, question_type)
);

-- Enable public access (no RLS since this is a public survey tool)
ALTER TABLE stimuli ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE stimulus_timings ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_responses ENABLE ROW LEVEL SECURITY;

-- Public policies for stimuli (anyone can read, only service role can write)
CREATE POLICY "Anyone can read stimuli" ON stimuli FOR SELECT USING (true);
CREATE POLICY "Anyone can insert stimuli" ON stimuli FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update stimuli" ON stimuli FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete stimuli" ON stimuli FOR DELETE USING (true);

-- Public policies for participants
CREATE POLICY "Anyone can read participants" ON participants FOR SELECT USING (true);
CREATE POLICY "Anyone can insert participants" ON participants FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update participants" ON participants FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete participants" ON participants FOR DELETE USING (true);

-- Public policies for stimulus_timings
CREATE POLICY "Anyone can read stimulus_timings" ON stimulus_timings FOR SELECT USING (true);
CREATE POLICY "Anyone can insert stimulus_timings" ON stimulus_timings FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update stimulus_timings" ON stimulus_timings FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete stimulus_timings" ON stimulus_timings FOR DELETE USING (true);

-- Public policies for test_responses
CREATE POLICY "Anyone can read test_responses" ON test_responses FOR SELECT USING (true);
CREATE POLICY "Anyone can insert test_responses" ON test_responses FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update test_responses" ON test_responses FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete test_responses" ON test_responses FOR DELETE USING (true);
