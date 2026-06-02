-- ============================================================
-- Cadastro de Cursos Online - Script SQL Supabase
-- ============================================================

-- Create the courses table
CREATE TABLE courses (
  id UUID NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  platform VARCHAR(100) NOT NULL,
  category VARCHAR(100) NOT NULL,
  instructor VARCHAR(255) NOT NULL,
  workload INTEGER NOT NULL DEFAULT 0 CHECK (workload >= 0),
  course_url TEXT,
  start_date DATE,
  expected_end_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'paused')),
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX idx_courses_user_id ON courses(user_id);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_courses_created_at ON courses(created_at DESC);

-- Enable Row Level Security
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

-- RLS Policy: SELECT - users can only view their own courses
CREATE POLICY "Users can view own courses" ON courses
  FOR SELECT
  USING (auth.uid() = user_id);

-- RLS Policy: INSERT - users can only insert their own courses
CREATE POLICY "Users can insert own courses" ON courses
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policy: UPDATE - users can only update their own courses
CREATE POLICY "Users can update own courses" ON courses
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policy: DELETE - users can only delete their own courses
CREATE POLICY "Users can delete own courses" ON courses
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create function to auto-update updated_at column
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER on_courses_updated
  BEFORE UPDATE ON courses
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();
