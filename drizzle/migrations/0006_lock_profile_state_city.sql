-- State and city are now fixed once the profile is created, like name and gender.
REVOKE UPDATE (state, city) ON public.profiles FROM authenticated;