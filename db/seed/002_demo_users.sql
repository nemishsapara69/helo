-- 150 reproducible fictional accounts. The demo password works only for demo rows.
-- Existing profiles are preserved on reruns.
WITH fixtures AS (
  SELECT i,
    (ARRAY['Aisha','Lucas','Meera','Hana','Mateo','Fatima','Noah','Sofia','Arjun','Leila',
           'Yuki','Maya','Omar','Isabel','Ethan'])[1 + (i - 1) % 15] AS first_name,
    (ARRAY['Shah','Costa','Mori','Lopez','Reed','Ahmed','Park','Sharma','Silva','Chen'])
      [1 + (i - 1) / 15] AS last_name,
    1 + (get_byte(decode(md5(i::text), 'hex'), 0) % 8) AS locale,
    1 + (get_byte(decode(md5(i::text), 'hex'), 1) % 6) AS hobby,
    1 + (get_byte(decode(md5(i::text), 'hex'), 2) % 3) AS gender_index
  FROM generate_series(1, 150) AS fixture(i)
)
INSERT INTO users (
  id, slug, email, display_name, password_hash, dob, gender, country, language,
  bio, interests, auto_translate, notif_email, trust_score, created_at, updated_at, email_verified_at
)
SELECT
  ('de000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid,
  'demo-' || lpad(i::text, 3, '0'),
  'demo' || lpad(i::text, 3, '0') || '@example.test',
  first_name || ' ' || last_name,
  '9439bff22de4c27048b7429b3b20c247:af0735b9c256fea52066f426e5c83e0625e8efcb4d93a64c894a4b73965a2babb90b0b3799ceced35f1345a5d796a0fa4047643a20e02724f4ce205f4e2b7bcb',
  DATE '1984-01-01' + (i * 157 % 8400),
  (ARRAY['female','male','non-binary']::gender_t[])[gender_index],
  (ARRAY['India','United States','Japan','Brazil','Spain','Germany','Canada','France'])[locale],
  (ARRAY['en','en','ja','pt','es','de','en','fr'])[locale],
  (ARRAY[
    'Learning guitar and swapping playlists.',
    'Collecting recipes from the places I visit.',
    'Usually taking too many photos on weekend walks.',
    'Looking for people to practice conversation with.',
    'Happy to trade book recommendations.',
    'Always up for a discussion about films.'
  ])[hobby],
  ARRAY[(ARRAY['Music','Cooking','Photography','Languages','Books','Movies'])[hobby], 'Travel'],
  i % 4 <> 0, false, 82 + (i * 13 % 19),
  TIMESTAMPTZ '2026-01-01T00:00:00Z' + i * INTERVAL '1 day',
  TIMESTAMPTZ '2026-01-01T00:00:00Z' + i * INTERVAL '1 day',
  now()
FROM fixtures
ON CONFLICT DO NOTHING;

INSERT INTO friends (id, requester_id, addressee_id, status, created_at, responded_at)
SELECT ('df000000-0000-4000-8000-' || lpad(pair.i::text, 12, '0'))::uuid,
  requester.id, addressee.id, 'accepted',
  GREATEST(requester.created_at, addressee.created_at),
  GREATEST(requester.created_at, addressee.created_at) + INTERVAL '1 day'
FROM generate_series(1, 149, 3) AS pair(i)
JOIN users requester ON requester.email = 'demo' || lpad(pair.i::text, 3, '0') || '@example.test'
JOIN users addressee ON addressee.email = 'demo' || lpad((pair.i + 1)::text, 3, '0') || '@example.test'
ON CONFLICT DO NOTHING;
