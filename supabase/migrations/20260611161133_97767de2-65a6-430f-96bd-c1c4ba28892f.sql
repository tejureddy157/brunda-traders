
DROP POLICY IF EXISTS "Anyone can submit leads" ON public.leads;
CREATE POLICY "Public can submit valid leads" ON public.leads FOR INSERT
WITH CHECK (
  length(trim(name)) BETWEEN 2 AND 100
  AND length(trim(email)) BETWEEN 5 AND 255
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(trim(phone)) BETWEEN 6 AND 20
  AND length(trim(requirement)) BETWEEN 5 AND 2000
);
