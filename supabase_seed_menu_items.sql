-- Seed sample menu items for EasyCanteen
-- Run this in the Supabase SQL Editor (SQL) for your project.
-- Replace the menu_id value if you want to target a different menu.

BEGIN;

-- Replace this menu_id if different. This value comes from your Supabase screenshot.
-- Menu ID: 968b96b1-5c8b-42da-8190-a83a428e7728

INSERT INTO public.menu_items (menu_id, name, description, price)
VALUES
  ('968b96b1-5c8b-42da-8190-a83a428e7728', 'Pasta Primavera', 'Seasonal vegetable pasta with light tomato sauce', 8.50),
  ('968b96b1-5c8b-42da-8190-a83a428e7728', 'Grilled Chicken', 'Marinated grilled chicken with rice', 9.25);

COMMIT;

-- Verify the inserted rows:
-- SELECT * FROM public.menu_items WHERE menu_id = '968b96b1-5c8b-42da-8190-a83a428e7728';

-- If you prefer to remove them later:
-- DELETE FROM public.menu_items WHERE menu_id = '968b96b1-5c8b-42da-8190-a83a428e7728' AND name IN ('Pasta Primavera', 'Grilled Chicken');
