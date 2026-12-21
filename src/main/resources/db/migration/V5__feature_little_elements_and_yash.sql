-- Add two more sketches to the home page's featured work.
-- (V2 has already run in production, so changes to the seed go in new migrations like this one.)
UPDATE artworks SET featured = TRUE WHERE title IN ('Little Elements', 'Yash');
