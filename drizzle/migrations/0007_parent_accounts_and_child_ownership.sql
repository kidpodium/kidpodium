CREATE TABLE public.parent_accounts (id uuid PRIMARY KEY, full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 80), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.parent_accounts TO authenticated;
GRANT ALL ON public.parent_accounts TO service_role;
ALTER TABLE public.parent_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Parents read their own account" ON public.parent_accounts FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE TABLE public.parent_children (child_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE, parent_id uuid NOT NULL REFERENCES public.parent_accounts(id) ON DELETE CASCADE, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX parent_children_parent_created_idx ON public.parent_children(parent_id, created_at DESC);
GRANT SELECT ON public.parent_children TO authenticated;
GRANT ALL ON public.parent_children TO service_role;
ALTER TABLE public.parent_children ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Family reads their own child links" ON public.parent_children FOR SELECT TO authenticated USING (parent_id = (select auth.uid()) OR child_id = (select auth.uid()));
CREATE FUNCTION public.register_parent(_full_name text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id = auth.uid() AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'Verify your email first'; END IF;
 IF EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid()) THEN RAISE EXCEPTION 'Existing child accounts cannot register as parents'; END IF;
 IF char_length(trim(_full_name)) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'Enter your name'; END IF;
 INSERT INTO public.parent_accounts(id, full_name) VALUES(auth.uid(),trim(_full_name)) ON CONFLICT(id) DO NOTHING;
END; $$;
REVOKE ALL ON FUNCTION public.register_parent(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.register_parent(text) TO authenticated;
CREATE FUNCTION public.lock_parent_created_child_details() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN
 IF EXISTS (SELECT 1 FROM public.parent_children WHERE child_id = OLD.id) AND (NEW.full_name,NEW.date_of_birth,NEW.gender,NEW.state,NEW.city) IS DISTINCT FROM (OLD.full_name,OLD.date_of_birth,OLD.gender,OLD.state,OLD.city) THEN RAISE EXCEPTION 'Child details cannot be changed once saved'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER lock_parent_created_child_details BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.lock_parent_created_child_details();