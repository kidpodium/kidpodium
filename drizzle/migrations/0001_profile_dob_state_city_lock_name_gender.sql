ALTER TABLE public.profiles
  ADD COLUMN date_of_birth date,
  ADD COLUMN state text CHECK (char_length(state) BETWEEN 1 AND 60),
  ADD COLUMN city text CHECK (char_length(city) BETWEEN 1 AND 80);

ALTER TABLE public.profiles
  ALTER COLUMN class DROP NOT NULL,
  ALTER COLUMN age_group DROP NOT NULL,
  ALTER COLUMN location DROP NOT NULL;

COMMENT ON COLUMN public.profiles.class IS 'DEPRECATED: class is no longer collected';
COMMENT ON COLUMN public.profiles.age_group IS 'DEPRECATED: age group is derived from date_of_birth';
COMMENT ON COLUMN public.profiles.location IS 'DEPRECATED: replaced by state and city';

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_birth_and_place_required
  CHECK (date_of_birth IS NOT NULL AND state IS NOT NULL AND city IS NOT NULL) NOT VALID;

-- Name and gender are fixed once the profile exists: only these columns may be updated.
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (date_of_birth, state, city) ON public.profiles TO authenticated;