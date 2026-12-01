-- Development seed: six public stories. Safe to rerun.

INSERT INTO stories (id, author_name, author_handle, category, title, caption, media_url, privacy, created_at, location) VALUES
('11111111-1111-4111-8111-111111111101', 'Sofia Morales', '@sofiam', 'Friendship',
 'Two strangers in Madrid & Seoul turned into weekly coffee catchups',
 'Matched on Make a Friend while sketching in a rainy afternoon cafe. Six months later we still call every Sunday morning.',
 '/src/assets/images/story_friendship_1795686520171.jpg', 'public', '2026-11-22T14:30:00Z', 'Madrid, Spain'),
('11111111-1111-4111-8111-111111111102', 'Yuki Tanaka', '@yukit', 'Culture',
 'Midnight Kyoto walk shared live with someone in Toronto',
 'Showed the lantern alleys of Pontocho during an evening walk while learning how winter feels across the ocean.',
 '/src/assets/images/story_culture_1795686521141.jpg', 'public', '2026-11-23T19:15:00Z', 'Kyoto, Japan'),
('11111111-1111-4111-8111-111111111103', 'Lucas Weber', '@lucasw', 'Language',
 'Cleared my B2 Spanish conversation anxiety in three weeks',
 'Using Language Practice mode with inline translation meant I never froze when I forgot a verb.',
 '/src/assets/images/story_language_1795686520129.jpg', 'public', '2026-11-24T09:45:00Z', 'Berlin, Germany'),
('11111111-1111-4111-8111-111111111104', 'Emma Wright', '@emmaw', 'Music',
 'Swapping acoustic chord progressions across time zones',
 'Filtered by Music and Indie, met a session bassist in Mumbai, and co-wrote a chorus in 25 minutes.',
 '/src/assets/images/story_music_1795686520469.jpg', 'public', '2026-11-25T16:10:00Z', 'Bristol, UK'),
('11111111-1111-4111-8111-111111111105', 'Arjun Nair', '@arjunn', 'Travel',
 'Getting local street food recs before landing in Lisbon',
 'Set my country filter to Portugal on Deep Talks and got a hand-typed list of neighborhood bakeries.',
 '/src/assets/images/hero_video_chat_1795686521049.jpg', 'public', '2026-11-25T20:05:00Z', 'Bengaluru, India'),
('11111111-1111-4111-8111-111111111106', 'Omar Hassan', '@omarh', 'Career',
 'Mock product design critiques with peers around the globe',
 'Speed Round gave me crisp 60-second portfolio feedback from designers I would never have crossed paths with.',
 '/src/assets/images/story_language_1795686520129.jpg', 'public', '2026-11-26T00:10:00Z', 'Cairo, Egypt')
ON CONFLICT (id) DO NOTHING;
