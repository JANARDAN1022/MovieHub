-- Update visits system to track unique visits per user
-- This script replaces the simple view_count with a proper visits tracking system

-- Create visits table to track unique visits per user per movie
CREATE TABLE IF NOT EXISTS public.visits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  movie_id UUID REFERENCES public.movies(id) ON DELETE CASCADE NOT NULL,
  visited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, movie_id)
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_visits_user_id ON public.visits(user_id);
CREATE INDEX IF NOT EXISTS idx_visits_movie_id ON public.visits(movie_id);
CREATE INDEX IF NOT EXISTS idx_visits_visited_at ON public.visits(visited_at);

-- Enable RLS for visits table
ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;

-- RLS Policies for visits table
CREATE POLICY "Users can view all visits" ON public.visits
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert own visits" ON public.visits
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Update the increment function to track unique visits
CREATE OR REPLACE FUNCTION public.increment_movie_visits(p_movie_id UUID)
RETURNS VOID AS $$
BEGIN
  -- Only insert if user is authenticated and hasn't visited this movie before
  IF auth.uid() IS NOT NULL THEN
    INSERT INTO public.visits (user_id, movie_id)
    VALUES (auth.uid(), p_movie_id)
    ON CONFLICT (user_id, movie_id) DO NOTHING;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get visit count for a movie
CREATE OR REPLACE FUNCTION public.get_movie_visit_count(p_movie_id UUID)
RETURNS INTEGER AS $$
DECLARE
  visit_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO visit_count
  FROM public.visits
  WHERE movie_id = p_movie_id;
  
  RETURN COALESCE(visit_count, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update movies table to use visit_count instead of view_count
-- (This will be handled by the application, but we can rename the column if needed)
-- ALTER TABLE public.movies RENAME COLUMN view_count TO visit_count;
