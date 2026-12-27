BEGIN;

-- Reset app content tables for repeatable reseeding.
-- Leave users intact so the seeded admin account and any auth setup survive.
TRUNCATE TABLE reviews, books;

-- Restart book ids only. Queue jobs are named after review ids and stay in Redis,
-- so a reused review id would match an old job and never get its AI summary.
ALTER SEQUENCE books_id_seq RESTART WITH 1;

-- Covers use Open Library cover ids because its ISBN lookups are rate limited.
-- age_days and age_hours spread the dates out so "Newest" has a real order.
WITH book_data (title, author, description, cover_image_url, age_days) AS (
    VALUES
        (
            'Project Hail Mary',
            'Andy Weir',
            'A lone astronaut wakes up far from Earth with no memory of who he is. He has to work out his mission, and then finish it, before the sun goes dim.',
            'https://covers.openlibrary.org/b/id/12455001-L.jpg',
            14
        ),
        (
            'Circe',
            'Madeline Miller',
            'The minor goddess from the Odyssey tells her own story, from an unhappy childhood among the gods to exile on an island and the power she builds there.',
            'https://covers.openlibrary.org/b/id/8283869-L.jpg',
            17
        ),
        (
            'Klara and the Sun',
            'Kazuo Ishiguro',
            'An artificial friend with sharp powers of observation waits in a shop window for a child to choose her, then learns what people will do for love.',
            'https://covers.openlibrary.org/b/id/10673548-L.jpg',
            20
        ),
        (
            'The Garden of Evening Mists',
            'Tan Twan Eng',
            'A retired judge returns to the Cameron Highlands, where she was once apprenticed to a Japanese gardener in the years after the war.',
            'https://covers.openlibrary.org/b/id/7759551-L.jpg',
            23
        ),
        (
            'A Man Called Ove',
            'Fredrik Backman',
            'A grumpy widower has his strict routines interrupted by a noisy young family who move in next door and will not leave him alone.',
            'https://covers.openlibrary.org/b/id/8314262-L.jpg',
            26
        ),
        (
            'Educated',
            'Tara Westover',
            'A memoir of growing up in a survivalist family in Idaho, entering a classroom for the first time at seventeen, and going on to earn a PhD.',
            'https://covers.openlibrary.org/b/id/8314077-L.jpg',
            29
        ),
        (
            'Dune',
            'Frank Herbert',
            'A noble family takes control of a desert planet, the only source of the most valuable substance in the universe, and walks into a trap.',
            'https://covers.openlibrary.org/b/id/15110282-L.jpg',
            32
        ),
        (
            'Sapiens',
            'Yuval Noah Harari',
            'A sweeping history of our species, from the first humans to the present, built around the stories we agree to believe in.',
            'https://covers.openlibrary.org/b/id/14369194-L.jpg',
            35
        ),
        (
            'The Night Circus',
            'Erin Morgenstern',
            'A black and white circus appears without warning and opens only at night. Behind it, two young magicians are bound to a contest neither fully understands.',
            'https://covers.openlibrary.org/b/id/8750523-L.jpg',
            38
        ),
        (
            'Bad Blood',
            'John Carreyrou',
            'The inside story of Theranos, the blood-testing company that raised hundreds of millions of dollars on a machine that did not work.',
            'https://covers.openlibrary.org/b/id/12735645-L.jpg',
            41
        ),
        (
            'The Silent Patient',
            'Alex Michaelides',
            'A famous painter shoots her husband and never speaks again. A psychotherapist becomes determined to find out why.',
            'https://covers.openlibrary.org/b/id/14656934-L.jpg',
            44
        ),
        (
            'Never Let Me Go',
            'Kazuo Ishiguro',
            'Three friends look back on an English boarding school that seemed perfect, and slowly understand what they were being prepared for.',
            'https://covers.openlibrary.org/b/id/13160732-L.jpg',
            47
        ),
        (
            'Quiet',
            'Susan Cain',
            'A look at how much workplaces and schools lose by favouring people who talk the most, and what introverts bring instead.',
            'https://covers.openlibrary.org/b/id/8142530-L.jpg',
            50
        ),
        (
            '1984',
            'George Orwell',
            'In a state that watches everyone and rewrites the past, a minor official starts a diary and begins to think for himself.',
            'https://covers.openlibrary.org/b/id/15286255-L.jpg',
            53
        ),
        (
            'To Kill a Mockingbird',
            'Harper Lee',
            'A young girl in Alabama watches her father defend a Black man accused of a crime he did not commit.',
            'https://covers.openlibrary.org/b/id/15162569-L.jpg',
            56
        ),
        (
            'Pride and Prejudice',
            'Jane Austen',
            'Elizabeth Bennet meets the proud Mr Darcy, and both of them are wrong about nearly everything.',
            'https://covers.openlibrary.org/b/id/12645114-L.jpg',
            59
        ),
        (
            'Gone Girl',
            'Gillian Flynn',
            'A woman disappears on her fifth wedding anniversary and her husband becomes the obvious suspect. Neither of them is telling the whole truth.',
            'https://covers.openlibrary.org/b/id/11568078-L.jpg',
            62
        ),
        (
            'The Hobbit',
            'J.R.R. Tolkien',
            'Bilbo Baggins would rather stay at home. Instead he joins thirteen dwarves and a wizard on a journey to win back a mountain from a dragon.',
            'https://covers.openlibrary.org/b/id/12003329-L.jpg',
            65
        ),
        (
            'Shoe Dog',
            'Phil Knight',
            'The founder of Nike remembers the early years: selling shoes from a car, constant debt, and a company that nearly failed again and again.',
            'https://covers.openlibrary.org/b/id/12288384-L.jpg',
            68
        ),
        (
            'The Kite Runner',
            'Khaled Hosseini',
            'A boy in Kabul betrays his closest friend. Years later, living in America, he is given a chance to put it right.',
            'https://covers.openlibrary.org/b/id/12728870-L.jpg',
            71
        ),
        (
            'A Brief History of Time',
            'Stephen Hawking',
            'Where the universe came from, how it might end, and what black holes and time have to do with it, written for people who are not physicists.',
            'https://covers.openlibrary.org/b/id/14589690-L.jpg',
            74
        ),
        (
            'The Immortal Life of Henrietta Lacks',
            'Rebecca Skloot',
            'Cells taken from a woman without her knowledge in 1951 changed medicine. Her family did not find out for more than twenty years.',
            'https://covers.openlibrary.org/b/id/10593122-L.jpg',
            77
        ),
        (
            'Where the Crawdads Sing',
            'Delia Owens',
            'A girl left alone in the North Carolina marshes raises herself, and becomes a suspect when a local man is found dead.',
            'https://covers.openlibrary.org/b/id/13011470-L.jpg',
            80
        ),
        (
            'Man''s Search for Meaning',
            'Viktor E. Frankl',
            'A psychiatrist describes his time in the Nazi concentration camps and what it taught him about why people keep going.',
            'https://covers.openlibrary.org/b/id/8513458-L.jpg',
            83
        ),
        (
            'The Name of the Wind',
            'Patrick Rothfuss',
            'A legendary figure, now hiding as an innkeeper, tells the true story of how he became famous.',
            'https://covers.openlibrary.org/b/id/8259359-L.jpg',
            86
        ),
        (
            'Meditations',
            'Marcus Aurelius',
            'Private notes from a Roman emperor to himself about duty, anger, death and getting out of bed in the morning.',
            'https://covers.openlibrary.org/b/id/15256763-L.jpg',
            89
        ),
        (
            'The Great Gatsby',
            'F. Scott Fitzgerald',
            'Over one summer on Long Island, a mysterious millionaire throws enormous parties in the hope that one particular guest will come.',
            'https://covers.openlibrary.org/b/id/14314120-L.jpg',
            92
        ),
        (
            'The Alchemist',
            'Paulo Coelho',
            'A shepherd boy leaves Spain to look for treasure near the pyramids and learns to listen to his heart on the way.',
            'https://covers.openlibrary.org/b/id/15091614-L.jpg',
            95
        ),
        (
            'Designing Data-Intensive Applications',
            'Martin Kleppmann',
            'How databases, queues and distributed systems really behave, what they promise, and what happens when machines fail.',
            'https://covers.openlibrary.org/b/id/8434671-L.jpg',
            98
        ),
        (
            'The Pragmatic Programmer',
            'David Thomas & Andrew Hunt',
            'Short, practical lessons on building software well and looking after your own career while you do it.',
            'https://covers.openlibrary.org/b/id/10143650-L.jpg',
            101
        ),
        (
            'Clean Code',
            'Robert C. Martin',
            'A practical guide to writing code that other people can read, change and trust.',
            'https://covers.openlibrary.org/b/id/5547794-L.jpg',
            104
        ),
        (
            'Refactoring',
            'Martin Fowler',
            'A catalogue of small, safe steps for improving the design of code that already works.',
            'https://covers.openlibrary.org/b/id/8507565-L.jpg',
            107
        ),
        (
            'Eloquent JavaScript',
            'Marijn Haverbeke',
            'An introduction to JavaScript, programming and the browser, with exercises and larger projects to build.',
            'https://covers.openlibrary.org/b/id/8508178-L.jpg',
            110
        ),
        (
            'You Don''t Know JS Yet',
            'Kyle Simpson',
            'A close look at how JavaScript really works, written for people who already use it every day.',
            NULL,
            113
        ),
        (
            'The Phoenix Project',
            'Gene Kim, Kevin Behr & George Spafford',
            'A novel about an IT manager with ninety days to rescue a failing project, and what factories can teach software teams.',
            'https://covers.openlibrary.org/b/id/15351481-L.jpg',
            116
        ),
        (
            'The Design of Everyday Things',
            'Don Norman',
            'Why some doors, taps and screens confuse us, and how good design makes the right action obvious.',
            'https://covers.openlibrary.org/b/id/15385850-L.jpg',
            119
        ),
        (
            'Inspired',
            'Marty Cagan',
            'How strong product teams decide what to build, and how they test ideas before spending months on them.',
            'https://covers.openlibrary.org/b/id/13348591-L.jpg',
            122
        ),
        (
            'The Mom Test',
            'Rob Fitzpatrick',
            'How to talk to customers so that even your mother could not lie to you about your business idea.',
            'https://covers.openlibrary.org/b/id/10660557-L.jpg',
            125
        ),
        (
            'Atomic Habits',
            'James Clear',
            'Why small changes add up, and how to set up your day so that good habits are the easy choice.',
            'https://covers.openlibrary.org/b/id/12886417-L.jpg',
            128
        ),
        (
            'Deep Work',
            'Cal Newport',
            'The case for long stretches of focused work, and how to protect them from email, chat and meetings.',
            'https://covers.openlibrary.org/b/id/14859612-L.jpg',
            131
        ),
        (
            'Thinking, Fast and Slow',
            'Daniel Kahneman',
            'A Nobel Prize winner explains the two ways we think, and the mistakes that come from trusting the quick one.',
            'https://covers.openlibrary.org/b/id/13775637-L.jpg',
            134
        ),
        (
            'The Psychology of Money',
            'Morgan Housel',
            'Short stories about why sensible people do strange things with money, and why behaviour matters more than spreadsheets.',
            'https://covers.openlibrary.org/b/id/15771048-L.jpg',
            137
        ),
        (
            'The Lean Startup',
            'Eric Ries',
            'Build something small, measure what people do, learn from it, and repeat before the money runs out.',
            'https://covers.openlibrary.org/b/id/7104760-L.jpg',
            140
        ),
        (
            'Zero to One',
            'Peter Thiel',
            'Notes on building companies that create something new instead of copying what already works.',
            'https://covers.openlibrary.org/b/id/15777570-L.jpg',
            143
        ),
        (
            'Sprint',
            'Jake Knapp, John Zeratsky & Braden Kowitz',
            'A five-day plan for taking a big question from idea to tested prototype.',
            'https://covers.openlibrary.org/b/id/7431269-L.jpg',
            146
        ),
        (
            'Hooked',
            'Nir Eyal',
            'A four-step model of why some apps become a habit, and how to build one.',
            'https://covers.openlibrary.org/b/id/15208776-L.jpg',
            149
        ),
        (
            'Make Time',
            'Jake Knapp & John Zeratsky',
            'Eighty-seven small tactics for choosing one thing that matters each day and defending it.',
            'https://covers.openlibrary.org/b/id/14179816-L.jpg',
            152
        ),
        (
            'The Almanack of Naval Ravikant',
            'Eric Jorgenson',
            'Collected thoughts from an investor on wealth, judgement and being content with what you have.',
            'https://covers.openlibrary.org/b/id/10449931-L.jpg',
            155
        )
),
inserted_books AS (
    INSERT INTO books (title, author, description, cover_image_url, created_at)
    SELECT
        title,
        author,
        description,
        cover_image_url,
        CURRENT_TIMESTAMP - age_days * INTERVAL '1 day'
    FROM book_data
    ORDER BY age_days DESC
    RETURNING id, title
),
review_data (
    book_title,
    reviewer_name,
    text,
    rating,
    summary,
    sentiment_score,
    tags,
    age_hours
) AS (
    VALUES
        (
            'Project Hail Mary',
            'Aisyah',
            'I finished this in two sittings. The science problems are fun even when you cannot follow every step, and the friendship at the centre of the book caught me completely off guard. I laughed out loud on a train.',
            5,
            'A gripping read that pairs playful science with a surprisingly moving friendship. The reviewer finished it in two sittings.',
            0.96,
            '["science fiction", "friendship", "problem solving"]'::jsonb,
            48
        ),
        (
            'Project Hail Mary',
            'Marcus',
            'Great pacing and a clever structure that switches between the ship and the past. The narrator''s jokes wear thin around the middle, but the last third more than makes up for it.',
            4,
            'Strong pacing and a clever two-timeline structure outweigh humour that wears thin. The final third is the highlight.',
            0.78,
            '["science fiction", "pacing", "humour"]'::jsonb,
            96
        ),
        (
            'Project Hail Mary',
            'Priya',
            'I do not usually read science fiction and this one won me over. It explains things without talking down to you. The ending is exactly right.',
            5,
            'An accessible way into science fiction for a reader new to the genre. Clear explanations and a satisfying ending stood out.',
            0.93,
            '["science fiction", "accessible", "ending"]'::jsonb,
            144
        ),
        (
            'Project Hail Mary',
            'Tomasz',
            'Entertaining, but every obstacle follows the same pattern: something breaks, he does some maths, it works. I wanted more doubt and fewer quick fixes.',
            3,
            'Entertaining but repetitive, with problems solved too neatly. The reviewer wanted more real uncertainty.',
            0.52,
            '["repetitive", "problem solving"]'::jsonb,
            192
        ),
        (
            'Project Hail Mary',
            'Hui Min',
            'The audiobook is outstanding because sound matters so much to the story. I recommended it to my whole family and we are still talking about it.',
            5,
            'The audiobook earns high praise because sound is central to the story. It became a shared favourite in the reviewer''s family.',
            0.95,
            '["audiobook", "family", "science fiction"]'::jsonb,
            240
        ),
        (
            'Project Hail Mary',
            'Daniel',
            'A generous, optimistic book about people working together under pressure. Side characters on Earth are thin, but the main pair is a joy.',
            4,
            'An optimistic story about cooperation with a wonderful central pair. Supporting characters get less depth.',
            0.81,
            '["optimism", "teamwork", "characters"]'::jsonb,
            288
        ),
        (
            'Circe',
            'Nadia',
            'Miller turns a few lines of Homer into a whole life. Circe is stubborn, lonely and very easy to root for. The writing is beautiful without slowing the story down.',
            5,
            'A minor figure from Homer becomes a full, sympathetic heroine. The prose is beautiful and never slows the story.',
            0.94,
            '["mythology", "character", "prose"]'::jsonb,
            102
        ),
        (
            'Circe',
            'Oliver',
            'The middle section drifts, since she is alone for long stretches. Still, the final chapters bring everything together in a way I did not see coming.',
            4,
            'A slow middle section is redeemed by an unexpected and satisfying ending.',
            0.74,
            '["mythology", "pacing", "ending"]'::jsonb,
            204
        ),
        (
            'Circe',
            'Siti',
            'I loved seeing famous heroes from the side, as guests who arrive, take what they want and leave. It changed how I think about the old myths.',
            5,
            'Familiar heroes look very different when seen by the woman they visit. The book changed how the reviewer reads the myths.',
            0.91,
            '["mythology", "perspective", "feminism"]'::jsonb,
            306
        ),
        (
            'Klara and the Sun',
            'Elena',
            'Quiet and unsettling. Klara notices everything and misunderstands just enough to break your heart. It leaves a lot unsaid, so do not expect answers about how the world works.',
            4,
            'A quiet, unsettling novel whose narrator observes closely but misunderstands. It leaves much of its world unexplained.',
            0.77,
            '["artificial intelligence", "narrator", "melancholy"]'::jsonb,
            120
        ),
        (
            'Klara and the Sun',
            'Wei Jie',
            'Beautifully written but distant. I admired it more than I enjoyed it, and the plot takes a long time to begin.',
            3,
            'Admired for its writing but emotionally distant for this reviewer. The plot is slow to start.',
            0.48,
            '["slow pace", "prose"]'::jsonb,
            240
        ),
        (
            'Klara and the Sun',
            'Hannah',
            'The best book about technology I have read in years, mostly because it is really about faith and parents. I keep thinking about the last scene.',
            5,
            'Less about technology than about faith and parenthood. The final scene stayed with the reviewer.',
            0.9,
            '["artificial intelligence", "faith", "family"]'::jsonb,
            360
        ),
        (
            'The Garden of Evening Mists',
            'Farid',
            'One of the finest novels set in Malaysia. The highlands feel damp and green on every page, and the questions about memory and forgiveness stay open, as they should.',
            5,
            'A standout Malaysian novel with a vivid highland setting. It leaves its questions about memory and forgiveness open.',
            0.95,
            '["malaysia", "memory", "forgiveness"]'::jsonb,
            138
        ),
        (
            'The Garden of Evening Mists',
            'Grace',
            'Slow in the way a garden is slow. It took me fifty pages to settle in, then I did not want to leave. Some background on the Emergency helps.',
            4,
            'A slow start gives way to deep absorption. Knowing some history of the Malayan Emergency helps.',
            0.8,
            '["historical fiction", "slow pace", "malaysia"]'::jsonb,
            276
        ),
        (
            'The Garden of Evening Mists',
            'Kenji',
            'A careful, fair treatment of a painful history. The passages about garden design and borrowed scenery are wonderful.',
            4,
            'Handles a painful history with care. The writing on Japanese garden design is a particular strength.',
            0.82,
            '["history", "gardens", "japan"]'::jsonb,
            414
        ),
        (
            'A Man Called Ove',
            'Linda',
            'I cried on page 40 and again on nearly every page after 250. Ove is my late father in a flat cap. Funny, warm and never sugary.',
            5,
            'A funny and moving portrait that reminded the reviewer of their father. Warm without becoming sugary.',
            0.95,
            '["grief", "humour", "community"]'::jsonb,
            125
        ),
        (
            'A Man Called Ove',
            'Samuel',
            'You can see where it is going early on, and it still works. The neighbours are as good as Ove himself.',
            4,
            'A predictable path that still delivers, helped by a strong cast of neighbours.',
            0.79,
            '["community", "characters", "predictable"]'::jsonb,
            250
        ),
        (
            'A Man Called Ove',
            'Mei Ling',
            'Sweet, but it pushes the emotional buttons a little too hard for me. The short chapters make it an easy holiday read.',
            3,
            'A sweet, easy read that felt emotionally manipulative at times.',
            0.55,
            '["sentimental", "light read"]'::jsonb,
            374
        ),
        (
            'A Man Called Ove',
            'Jonas',
            'Our book club agreed on this one, which has never happened before. It made us talk about loneliness and who checks on whom.',
            5,
            'A rare unanimous favourite for a book club. It led to a real conversation about loneliness.',
            0.92,
            '["book club", "loneliness", "community"]'::jsonb,
            499
        ),
        (
            'Educated',
            'Rachel',
            'Hard to read and harder to put down. She is fair to people who were not fair to her, and she admits where her memory differs from her family''s.',
            5,
            'A difficult but compelling memoir. The reviewer valued its fairness and honesty about uncertain memories.',
            0.93,
            '["memoir", "family", "education"]'::jsonb,
            139
        ),
        (
            'Educated',
            'Imran',
            'I teach first-generation students and this put words to things they struggle to explain. Education gives you a new life and it can cost you the old one.',
            5,
            'A teacher found it captured what first-generation students go through. Education is shown as both a gain and a loss.',
            0.9,
            '["education", "identity", "family"]'::jsonb,
            278
        ),
        (
            'Educated',
            'Beth',
            'Powerful, though some scenes of injury are very graphic. The Cambridge chapters felt rushed next to the detail of the early ones.',
            4,
            'Powerful but graphic in places. The later chapters feel rushed compared with the childhood ones.',
            0.72,
            '["memoir", "graphic content", "pacing"]'::jsonb,
            418
        ),
        (
            'Educated',
            'Arjun',
            'I kept having to remind myself that this is not fiction. The writing is plain, and that makes it hit harder.',
            4,
            'So extreme that it reads like fiction. Plain writing makes the events hit harder.',
            0.79,
            '["memoir", "resilience", "writing style"]'::jsonb,
            557
        ),
        (
            'Dune',
            'Viktor',
            'The world is so complete that it feels like history. Politics, religion and ecology all pull on each other. Use the glossary at the back and push through the first hundred pages.',
            5,
            'Exceptional world-building that links politics, religion and ecology. The first hundred pages take patience.',
            0.92,
            '["science fiction", "world building", "politics"]'::jsonb,
            110
        ),
        (
            'Dune',
            'Chloe',
            'I respect it, but the characters talk like chess players and everyone''s thoughts are spelled out. Great ideas, stiff people.',
            3,
            'Great ideas held back by stiff characters and over-explained thoughts.',
            0.5,
            '["science fiction", "characters", "dense"]'::jsonb,
            219
        ),
        (
            'Dune',
            'Hafiz',
            'My third time through, and I still find new things. It is a warning about following heroes, not a celebration of one, and that is easy to miss when you are young.',
            5,
            'A re-reader finds new depth each time. They see it as a warning about hero worship.',
            0.94,
            '["rereading", "power", "science fiction"]'::jsonb,
            329
        ),
        (
            'Dune',
            'Ingrid',
            'Came to it from the films. The book has far more about ecology and far more scheming. Slow in places but worth it.',
            4,
            'Offers more ecology and political scheming than the films. Slow in places but worthwhile.',
            0.76,
            '["adaptation", "ecology", "politics"]'::jsonb,
            439
        ),
        (
            'Dune',
            'Leo',
            'Not for me. Too many invented words, too little warmth, and I stopped caring who won. I gave up at the halfway point.',
            2,
            'Invented vocabulary and a lack of warmth put this reviewer off. They stopped halfway.',
            0.28,
            '["dense", "did not finish"]'::jsonb,
            549
        ),
        (
            'Dune',
            'Sofia',
            'The sandworm scenes alone are worth the price. Herbert makes water feel more precious than gold.',
            5,
            'Memorable sandworm scenes and a vivid sense of scarcity made this a favourite.',
            0.9,
            '["desert", "world building", "tension"]'::jsonb,
            658
        ),
        (
            'Sapiens',
            'Amir',
            'The idea that money, nations and companies are shared stories rearranged my thinking. You will want to argue with it, which is part of the fun.',
            5,
            'Its idea of shared stories changed how the reviewer sees money and nations. It invites argument.',
            0.89,
            '["history", "ideas", "society"]'::jsonb,
            168
        ),
        (
            'Sapiens',
            'Katherine',
            'Very readable, but it makes huge claims with thin evidence, especially in the second half. Treat it as an essay and not as a textbook.',
            3,
            'Readable but too confident in places. Best treated as an essay and not a textbook.',
            0.46,
            '["history", "evidence", "critical"]'::jsonb,
            336
        ),
        (
            'Sapiens',
            'Jia Hao',
            'The early chapters on foragers and farming are the best part. I bought two books from the notes because of it.',
            4,
            'The chapters on foragers and farming stand out. It led the reviewer to further reading.',
            0.8,
            '["anthropology", "agriculture", "history"]'::jsonb,
            504
        ),
        (
            'Sapiens',
            'Miguel',
            'A good gift for someone who says they do not like history. The tone is dry and funny, and the chapters are short.',
            4,
            'A good pick for people who avoid history, thanks to dry humour and short chapters.',
            0.77,
            '["gift", "humour", "accessible"]'::jsonb,
            672
        ),
        (
            'The Night Circus',
            'Freya',
            'Pure atmosphere. I could smell the caramel. I would read a hundred more pages of nothing but tents.',
            5,
            'A richly atmospheric novel with a setting the reviewer never wanted to leave.',
            0.92,
            '["atmosphere", "magic", "setting"]'::jsonb,
            228
        ),
        (
            'The Night Circus',
            'Ben',
            'Lovely to look at, with very little at stake. The contest has no clear rules, so it is hard to feel tension.',
            3,
            'Beautiful but low on tension, because the central contest is never clearly explained.',
            0.47,
            '["atmosphere", "plot", "slow pace"]'::jsonb,
            456
        ),
        (
            'The Night Circus',
            'Nurul',
            'A slow, romantic book for rainy evenings. The jumping dates confused me until I started reading the chapter headings properly.',
            4,
            'A slow, romantic read. The shifting dates need attention.',
            0.82,
            '["romance", "timeline", "magic"]'::jsonb,
            684
        ),
        (
            'Bad Blood',
            'Stephanie',
            'Reads like a thriller. The most shocking part is how many clever people looked away. The former employees who spoke up deserve enormous credit.',
            5,
            'A true story with the pace of a thriller. The courage of the whistleblowers stands out.',
            0.93,
            '["business", "fraud", "journalism"]'::jsonb,
            246
        ),
        (
            'Bad Blood',
            'Raj',
            'I work in medical devices and had to stop a few times just to breathe. Every founder should read this before saying fake it till you make it.',
            5,
            'A medical device professional found it alarming and essential. They recommend it to every founder.',
            0.91,
            '["healthcare", "startups", "ethics"]'::jsonb,
            492
        ),
        (
            'Bad Blood',
            'Paul',
            'Excellent reporting. There are a lot of names to keep track of, so a list of people at the front would have helped.',
            4,
            'Excellent reporting, though the large cast is hard to track.',
            0.78,
            '["journalism", "investigation"]'::jsonb,
            738
        ),
        (
            'The Silent Patient',
            'Zoe',
            'I guessed part of the twist but not all of it. Fast, moody and ideal for a flight.',
            4,
            'A quick, moody thriller with a twist that was only partly predictable.',
            0.79,
            '["thriller", "twist", "fast paced"]'::jsonb,
            264
        ),
        (
            'The Silent Patient',
            'Haziq',
            'The twist works, but no therapist would behave like this and nobody at the clinic seems to notice. It took me out of the story.',
            2,
            'The twist lands, but unrealistic behaviour at the clinic broke the reviewer''s belief in the story.',
            0.3,
            '["thriller", "unrealistic"]'::jsonb,
            528
        ),
        (
            'The Silent Patient',
            'Carmen',
            'Stayed up until 3 am. I went straight back to the first chapter to see how I had been fooled.',
            5,
            'So gripping that the reviewer stayed up late and then reread the opening for clues.',
            0.88,
            '["thriller", "twist", "page turner"]'::jsonb,
            792
        ),
        (
            'Never Let Me Go',
            'Alice',
            'Devastating, and it never raises its voice. The horror is in how calmly everyone accepts things.',
            5,
            'A quietly devastating novel. Its power comes from how calmly the characters accept their fate.',
            0.9,
            '["dystopia", "friendship", "melancholy"]'::jsonb,
            282
        ),
        (
            'Never Let Me Go',
            'Dmitri',
            'I spent half the book wanting them to run. Then I realised that was the point.',
            4,
            'The characters'' passivity is frustrating at first, then turns out to be the point.',
            0.73,
            '["dystopia", "acceptance", "themes"]'::jsonb,
            564
        ),
        (
            'Never Let Me Go',
            'Yasmin',
            'Well made but so restrained that I felt shut out. I preferred Klara and the Sun.',
            3,
            'Skilful but too restrained for this reviewer, who preferred another Ishiguro novel.',
            0.5,
            '["restrained", "comparison"]'::jsonb,
            846
        ),
        (
            'Quiet',
            'Noor',
            'I have spent years apologising for needing time alone. This helped me stop. I also gave it to my very outgoing manager and our meetings got better.',
            5,
            'Helped the reviewer accept their need for time alone. Sharing it with a manager improved their meetings.',
            0.92,
            '["introversion", "workplace", "self acceptance"]'::jsonb,
            300
        ),
        (
            'Quiet',
            'Greg',
            'A good core message, stretched. It sometimes makes extroverts the villains, which weakens the argument.',
            3,
            'A worthwhile message that runs long and is sometimes unfair to extroverts.',
            0.49,
            '["introversion", "repetitive", "balance"]'::jsonb,
            600
        ),
        (
            'Quiet',
            'Lina',
            'The chapter about raising quiet children is worth the book on its own.',
            4,
            'The chapter on raising quiet children is the standout.',
            0.81,
            '["parenting", "introversion"]'::jsonb,
            900
        ),
        (
            '1984',
            'Henry',
            'I read it at school and missed most of it. As an adult, the section on language scared me more than the cameras did.',
            5,
            'More powerful on an adult reread. Its ideas about controlling language were the most frightening part.',
            0.9,
            '["dystopia", "language", "rereading"]'::jsonb,
            254
        ),
        (
            '1984',
            'Mariam',
            'Bleak and necessary. Do not read it when you are already having a bad week.',
            5,
            'Bleak but essential reading, best saved for a good week.',
            0.88,
            '["dystopia", "bleak", "classic"]'::jsonb,
            509
        ),
        (
            '1984',
            'Colin',
            'The long extract from the forbidden book stops the story dead. Everything around it is brilliant.',
            4,
            'Brilliant apart from a long extract that halts the story.',
            0.7,
            '["pacing", "politics", "classic"]'::jsonb,
            763
        ),
        (
            '1984',
            'Anwar',
            'Still the best explanation of why facts matter. Short enough to read in a weekend, and it will stay with you for years.',
            5,
            'A short, lasting argument for why facts matter.',
            0.91,
            '["truth", "politics", "classic"]'::jsonb,
            1018
        ),
        (
            'To Kill a Mockingbird',
            'Joanna',
            'Scout''s voice carries it. She is funny and honest, and she sees more than the adults think she does.',
            5,
            'A funny, honest and perceptive child narrator carries the novel.',
            0.93,
            '["narrator", "justice", "classic"]'::jsonb,
            336
        ),
        (
            'To Kill a Mockingbird',
            'Terrence',
            'A moving book, though Tom Robinson deserved to be more of a person and less of a lesson. Read it alongside Black authors on the same period.',
            4,
            'Moving, but the reviewer wanted a fuller portrayal of Tom Robinson. They suggest pairing it with Black authors.',
            0.7,
            '["race", "justice", "perspective"]'::jsonb,
            672
        ),
        (
            'To Kill a Mockingbird',
            'Eunice',
            'I reread it before my daughter studied it at school. We had better conversations that month than we had all year.',
            5,
            'A parent''s reread led to valuable conversations with their daughter.',
            0.9,
            '["family", "school", "classic"]'::jsonb,
            1008
        ),
        (
            'Pride and Prejudice',
            'Charlotte',
            'So much funnier than people warn you. Mr Collins''s proposal is one of the best comic scenes ever written.',
            5,
            'Much funnier than its reputation. Mr Collins''s proposal is a comic high point.',
            0.95,
            '["humour", "romance", "classic"]'::jsonb,
            283
        ),
        (
            'Pride and Prejudice',
            'Ravi',
            'It took me a few chapters to get used to the sentences. After that I flew through it.',
            4,
            'The older style takes a few chapters to get used to, then reads quickly.',
            0.8,
            '["language", "classic", "romance"]'::jsonb,
            566
        ),
        (
            'Pride and Prejudice',
            'Bella',
            'I come back to it every winter. Elizabeth changing her mind is more exciting than most car chases.',
            5,
            'An annual comfort read. The heroine''s change of heart is the real thrill.',
            0.92,
            '["rereading", "character", "romance"]'::jsonb,
            850
        ),
        (
            'Pride and Prejudice',
            'Owen',
            'Clever, but there are a lot of drawing rooms. I liked the wit more than the plot.',
            3,
            'The wit appealed more than the plot, which felt confined.',
            0.52,
            '["wit", "slow pace"]'::jsonb,
            1133
        ),
        (
            'Gone Girl',
            'Jasmine',
            'Nasty, clever and impossible to put down. I trusted nobody by the end, including myself.',
            5,
            'A clever, dark thriller that leaves the reader trusting no one.',
            0.87,
            '["thriller", "unreliable narrator", "dark"]'::jsonb,
            372
        ),
        (
            'Gone Girl',
            'Patrick',
            'The first half is close to perfect. The ending annoyed me for a week, which may mean it worked.',
            4,
            'A near-perfect first half leads to a divisive ending the reviewer kept thinking about.',
            0.71,
            '["ending", "thriller", "marriage"]'::jsonb,
            744
        ),
        (
            'Gone Girl',
            'Huda',
            'Well written, but I disliked everybody and did not enjoy spending four hundred pages with them.',
            2,
            'Good writing could not make up for unlikeable characters.',
            0.27,
            '["unlikeable characters", "dark"]'::jsonb,
            1116
        ),
        (
            'The Hobbit',
            'Edward',
            'I read this aloud to my children over a month. They asked for the riddles chapter three times.',
            5,
            'A family read-aloud success, with the riddles chapter a clear favourite.',
            0.95,
            '["family", "adventure", "read aloud"]'::jsonb,
            390
        ),
        (
            'The Hobbit',
            'Aina',
            'A cosy adventure with a surprisingly serious ending. The dwarves blur together, but Bilbo and Smaug are perfect.',
            4,
            'A cosy adventure that turns serious. Bilbo and Smaug outshine the many dwarves.',
            0.83,
            '["fantasy", "adventure", "characters"]'::jsonb,
            780
        ),
        (
            'The Hobbit',
            'Lucas',
            'A better place to start than The Lord of the Rings. Light on its feet and full of good songs.',
            5,
            'Recommended as the best starting point for Tolkien.',
            0.9,
            '["fantasy", "beginner friendly"]'::jsonb,
            1170
        ),
        (
            'Shoe Dog',
            'Azlan',
            'Finally a founder who admits how close it came to falling apart. The fights with the bank are more tense than most thrillers.',
            5,
            'An unusually honest founder''s memoir. The battles over money create real tension.',
            0.91,
            '["business", "memoir", "startups"]'::jsonb,
            408
        ),
        (
            'Shoe Dog',
            'Monica',
            'Honest and well told. He is hard on himself as a father but passes quickly over the factory conditions, and I wanted more on that.',
            4,
            'Well told and self-critical, but light on the question of factory conditions.',
            0.76,
            '["business", "ethics", "memoir"]'::jsonb,
            816
        ),
        (
            'Shoe Dog',
            'Travis',
            'I am not into shoes or sport and I loved this. It is really about a group of misfits who believed in something.',
            5,
            'Appeals well beyond sports fans. At heart it is about a team of misfits.',
            0.89,
            '["teamwork", "memoir", "persistence"]'::jsonb,
            1224
        ),
        (
            'The Kite Runner',
            'Zahra',
            'It hurt to read, and I am glad I did. The Kabul of the early chapters is full of life, which makes what follows so much worse.',
            5,
            'A painful but worthwhile read. The lively early Kabul makes the later loss sharper.',
            0.9,
            '["afghanistan", "friendship", "guilt"]'::jsonb,
            426
        ),
        (
            'The Kite Runner',
            'Nathan',
            'Strong storytelling. A few coincidences near the end stretched my belief, but the last page is lovely.',
            4,
            'Strong storytelling with some unlikely coincidences and a lovely final page.',
            0.72,
            '["redemption", "coincidence", "ending"]'::jsonb,
            852
        ),
        (
            'The Kite Runner',
            'Fatimah',
            'A story about guilt more than war. Please check the content warnings first, because one scene is very hard.',
            4,
            'More about guilt than war. The reviewer advises checking content warnings first.',
            0.78,
            '["guilt", "content warning", "family"]'::jsonb,
            1278
        ),
        (
            'A Brief History of Time',
            'Theo',
            'I understood about two thirds of it, and that was enough to feel dizzy in a good way. Read a chapter, go for a walk, read it again.',
            4,
            'Challenging but rewarding. The reviewer suggests taking it one chapter at a time.',
            0.76,
            '["physics", "challenging", "space"]'::jsonb,
            444
        ),
        (
            'A Brief History of Time',
            'Shalini',
            'There is only one equation and a lot of dry humour. It is the reason I chose to study physics.',
            5,
            'Its humour and near absence of equations inspired the reviewer to study physics.',
            0.9,
            '["physics", "inspiration", "humour"]'::jsonb,
            888
        ),
        (
            'A Brief History of Time',
            'Craig',
            'The first half is clear. By imaginary time I was lost, and the drawings did not save me.',
            3,
            'Clear at first, but the later chapters lost this reviewer.',
            0.5,
            '["physics", "difficult"]'::jsonb,
            1332
        ),
        (
            'The Immortal Life of Henrietta Lacks',
            'Michelle',
            'It gives a name and a family back to something I only knew as HeLa on a tube. Every lab should have a copy.',
            5,
            'Restores the person behind the famous HeLa cells. The reviewer thinks every lab should own it.',
            0.93,
            '["medical ethics", "science", "family"]'::jsonb,
            462
        ),
        (
            'The Immortal Life of Henrietta Lacks',
            'Adam',
            'The science is explained very clearly. The author is quite present in the story, and that will not suit everyone.',
            4,
            'Clear science writing, though the author''s presence in the story may divide readers.',
            0.8,
            '["science", "writing style"]'::jsonb,
            924
        ),
        (
            'The Immortal Life of Henrietta Lacks',
            'Suraya',
            'Deborah''s search for her mother broke my heart. This is about consent, race and who profits.',
            5,
            'The daughter''s search is heartbreaking. The book raises hard questions about consent, race and profit.',
            0.9,
            '["consent", "race", "medical ethics"]'::jsonb,
            1386
        ),
        (
            'Where the Crawdads Sing',
            'Emily',
            'The marsh is the real main character. I read the nature passages twice.',
            5,
            'Vivid nature writing makes the marsh the star of the book.',
            0.88,
            '["nature", "setting", "mystery"]'::jsonb,
            480
        ),
        (
            'Where the Crawdads Sing',
            'Victor',
            'I could not believe in Kya. She goes from unable to read to published expert with very little struggle in between.',
            2,
            'The heroine''s rapid rise did not convince this reviewer.',
            0.32,
            '["unrealistic", "characters"]'::jsonb,
            960
        ),
        (
            'Where the Crawdads Sing',
            'Putri',
            'Part mystery, part love story. The court scenes move quickly and the ending surprised me.',
            4,
            'A mix of mystery and romance with brisk court scenes and a surprising end.',
            0.79,
            '["mystery", "romance", "ending"]'::jsonb,
            1440
        ),
        (
            'Man''s Search for Meaning',
            'Gabriel',
            'I read it after losing my job, and it put my trouble in proportion without making me feel foolish for having it.',
            5,
            'Offered perspective during a job loss without dismissing the reader''s pain.',
            0.92,
            '["meaning", "resilience", "psychology"]'::jsonb,
            498
        ),
        (
            'Man''s Search for Meaning',
            'Khadijah',
            'The first half should be read by everyone. It is calm, exact and without hatred.',
            5,
            'The account of the camps is calm, precise and free of hatred. The reviewer thinks everyone should read it.',
            0.94,
            '["history", "resilience", "essential"]'::jsonb,
            996
        ),
        (
            'Man''s Search for Meaning',
            'Simon',
            'The second part, on his method of therapy, is drier than the first. Still a book I will keep.',
            4,
            'The therapy section is drier than the memoir, but the book is a keeper.',
            0.7,
            '["psychology", "therapy"]'::jsonb,
            1494
        ),
        (
            'The Name of the Wind',
            'Dylan',
            'The magic system is the best I have read, and the writing sounds like music. Know before you start that the series is not finished.',
            5,
            'Praised for its magic system and musical prose. Readers should know the series is unfinished.',
            0.91,
            '["fantasy", "magic system", "unfinished series"]'::jsonb,
            516
        ),
        (
            'The Name of the Wind',
            'Michiko',
            'Kvothe is good at everything and tells you so. The university chapters are fun, but I needed a break from him.',
            3,
            'Enjoyable university chapters, but the hero''s constant talent became tiring.',
            0.5,
            '["fantasy", "characters"]'::jsonb,
            1032
        ),
        (
            'The Name of the Wind',
            'Ruben',
            'Being poor has rarely felt this real in a fantasy book. I cared more about his tuition than about the monsters.',
            4,
            'A fantasy that makes poverty feel real. Money worries were more gripping than the monsters.',
            0.8,
            '["fantasy", "poverty", "realism"]'::jsonb,
            1548
        ),
        (
            'Meditations',
            'Ismail',
            'He ruled an empire and still had to talk himself out of bed. I keep it by mine.',
            5,
            'The emperor''s everyday struggles make it relatable. The reviewer keeps it by the bed.',
            0.89,
            '["stoicism", "daily reading", "philosophy"]'::jsonb,
            712
        ),
        (
            'Meditations',
            'Laura',
            'Not a book to read from start to finish, because it repeats itself. Open it anywhere and take one page.',
            4,
            'Repetitive when read straight through, but rewarding a page at a time.',
            0.71,
            '["philosophy", "repetitive", "daily reading"]'::jsonb,
            1424
        ),
        (
            'The Great Gatsby',
            'Audrey',
            'Every sentence is polished and hardly any are wasted. The green light deserves its reputation.',
            5,
            'A short novel with highly polished prose that earns its reputation.',
            0.88,
            '["classic", "prose", "american dream"]'::jsonb,
            552
        ),
        (
            'The Great Gatsby',
            'Zul',
            'Beautiful sentences about people I would leave a party to avoid. I can see why it matters, but I did not love it.',
            3,
            'Beautiful prose about unpleasant people. The reviewer respected it more than they enjoyed it.',
            0.49,
            '["classic", "unlikeable characters"]'::jsonb,
            1104
        ),
        (
            'The Great Gatsby',
            'Naomi',
            'Better at thirty than at sixteen. Now it reads as a sad book about wanting the past back.',
            4,
            'Improves with age. It reads as a sad story about trying to recover the past.',
            0.8,
            '["rereading", "nostalgia", "classic"]'::jsonb,
            1656
        ),
        (
            'The Alchemist',
            'Isabella',
            'I read it just before moving abroad, and it gave me courage. Simple, but simple at the right time.',
            5,
            'A simple story that gave the reviewer courage before moving abroad.',
            0.9,
            '["courage", "travel", "inspiration"]'::jsonb,
            570
        ),
        (
            'The Alchemist',
            'Kelvin',
            'It says the same thing on every page. If the universe wanted me to like it, it did not try very hard.',
            2,
            'Too repetitive for this reviewer, who was not convinced by its message.',
            0.3,
            '["repetitive", "critical"]'::jsonb,
            1140
        ),
        (
            'The Alchemist',
            'Syafiq',
            'Think of it as a long fable and it works well. Read it in one afternoon.',
            4,
            'Works best as a fable read in a single afternoon.',
            0.75,
            '["fable", "short read"]'::jsonb,
            1710
        ),
        (
            'Designing Data-Intensive Applications',
            'Irfan',
            'It is heavy, but nothing else explains replication, consistency and partitioning this clearly. After the chapter on transactions I went back and fixed two bugs at work.',
            5,
            'The clearest explanation of replication and consistency the reviewer has found. It helped them fix two real bugs.',
            0.95,
            '["distributed systems", "databases", "architecture"]'::jsonb,
            336
        ),
        (
            'Designing Data-Intensive Applications',
            'Sandra',
            'I used it to prepare for system design interviews and kept it for the job. The references at the end of each chapter are a gold mine.',
            5,
            'Useful for system design interviews and day-to-day work, with excellent references.',
            0.92,
            '["system design", "interviews", "references"]'::jsonb,
            672
        ),
        (
            'Designing Data-Intensive Applications',
            'Peng',
            'Read it with a colleague, one chapter a week. The later chapters on stream processing are dense, and discussing them helped a lot.',
            4,
            'Best read slowly with a colleague, as the stream processing chapters are dense.',
            0.78,
            '["stream processing", "study group", "dense"]'::jsonb,
            1008
        ),
        (
            'Designing Data-Intensive Applications',
            'Yusuf',
            'It does not sell you a tool. It tells you which questions to ask before you choose one, and that advice will age well.',
            5,
            'Teaches which questions to ask before choosing a tool, so its advice should last.',
            0.93,
            '["architecture", "trade-offs", "databases"]'::jsonb,
            1344
        ),
        (
            'Designing Data-Intensive Applications',
            'Nicole',
            'Some of the products it mentions have moved on since it was written, but the principles have not. Not a first book for beginners.',
            4,
            'Some examples have dated but the principles hold. Not suited to beginners.',
            0.74,
            '["databases", "advanced", "dated examples"]'::jsonb,
            1680
        ),
        (
            'Designing Data-Intensive Applications',
            'Omar',
            'The chapter about clocks and unreliable networks should be required reading. I will never trust a timestamp again.',
            5,
            'The chapter on clocks and networks is a highlight that changed how the reviewer sees timestamps.',
            0.9,
            '["distributed systems", "networks", "time"]'::jsonb,
            2016
        ),
        (
            'The Pragmatic Programmer',
            'Charlie',
            'One of the few technical books that changed my daily habits. Tracer bullets and broken windows are part of how our team talks now.',
            5,
            'Changed the reviewer''s daily habits and gave their team a shared vocabulary.',
            0.92,
            '["software development", "habits", "teamwork"]'::jsonb,
            606
        ),
        (
            'The Pragmatic Programmer',
            'Aminah',
            'I read it in my first year as a developer and again in my fifth. Different chapters mattered each time.',
            4,
            'Rewards rereading, with different chapters useful at different career stages.',
            0.8,
            '["career growth", "rereading"]'::jsonb,
            1212
        ),
        (
            'The Pragmatic Programmer',
            'Felix',
            'Much of it is common sense by now, partly because this book made it so. The anniversary edition is a real update.',
            4,
            'Much of its advice is now standard practice. The anniversary edition is a worthwhile update.',
            0.73,
            '["best practices", "updated edition"]'::jsonb,
            1818
        ),
        (
            'Clean Code',
            'Alex',
            'The chapters on naming and small functions improved my code the same week. Take the stricter rules as advice and not as law.',
            4,
            'Immediate benefits from the naming and function chapters. Its stricter rules are best treated as advice.',
            0.75,
            '["readability", "naming", "best practices"]'::jsonb,
            499
        ),
        (
            'Clean Code',
            'Bob',
            'The principles hold up better than the examples. Some of the refactored Java is harder to follow than what it replaced.',
            3,
            'Principles outlast the examples, some of which make code harder to follow.',
            0.48,
            '["legacy code", "java", "critical"]'::jsonb,
            998
        ),
        (
            'Clean Code',
            'Jenna',
            'We give it to every new graduate, then argue about it over lunch. The arguments are half the value.',
            5,
            'Used for onboarding graduates, where the debates it starts are half the value.',
            0.88,
            '["onboarding", "teamwork", "readability"]'::jsonb,
            1498
        ),
        (
            'Clean Code',
            'Suresh',
            'Too absolute. Splitting everything into four-line functions made our codebase a maze.',
            2,
            'Applying its rules literally made this reviewer''s codebase harder to navigate.',
            0.34,
            '["critical", "over-engineering"]'::jsonb,
            1997
        ),
        (
            'Refactoring',
            'Dana',
            'The catalogue is useful, but the real lesson is the rhythm: a small change, run the tests, commit. I stopped being afraid of old code.',
            5,
            'Teaches a steady rhythm of small, tested changes. It removed the reviewer''s fear of old code.',
            0.9,
            '["refactoring", "testing", "legacy code"]'::jsonb,
            856
        ),
        (
            'Refactoring',
            'Benjamin',
            'The second edition uses JavaScript, which suited me. More of a reference than a book to read straight through.',
            4,
            'The JavaScript second edition is a good reference, less suited to reading straight through.',
            0.77,
            '["javascript", "reference"]'::jsonb,
            1712
        ),
        (
            'Eloquent JavaScript',
            'Hana',
            'Dense in parts, but the exercises made things stick. The robot project was where functions finally made sense to me.',
            4,
            'Dense but effective, with exercises and projects that make ideas stick.',
            0.74,
            '["javascript", "exercises", "learning"]'::jsonb,
            660
        ),
        (
            'Eloquent JavaScript',
            'Tariq',
            'It says it is for beginners, but the difficulty jumps around chapter five. I came back after a video course and liked it much more.',
            3,
            'The difficulty rises sharply for beginners. It worked better after an introductory course.',
            0.5,
            '["javascript", "beginners", "difficulty"]'::jsonb,
            1320
        ),
        (
            'Eloquent JavaScript',
            'Wen',
            'Free online and still worth buying. It teaches you to think, not just the syntax.',
            5,
            'Free online but worth buying, because it teaches thinking as well as syntax.',
            0.89,
            '["programming", "fundamentals", "value"]'::jsonb,
            1980
        ),
        (
            'You Don''t Know JS Yet',
            'Ethan',
            'I had used closures for years without being able to explain them. Now I can. The tone is a bit forceful.',
            4,
            'Gave an experienced developer a real understanding of closures. The tone can be forceful.',
            0.77,
            '["javascript", "closures", "deep dive"]'::jsonb,
            904
        ),
        (
            'You Don''t Know JS Yet',
            'Maya',
            'Very thorough, sometimes too thorough. I skipped through the parts about scope that I will never need.',
            3,
            'Extremely thorough, to the point where some sections felt unnecessary.',
            0.53,
            '["javascript", "detail"]'::jsonb,
            1808
        ),
        (
            'The Phoenix Project',
            'Kai',
            'A little theatrical, but I have worked with every one of these characters. It explained bottlenecks to me better than any course.',
            4,
            'Theatrical but familiar to anyone in IT. It explains bottlenecks better than a course.',
            0.78,
            '["devops", "bottlenecks", "workplace"]'::jsonb,
            696
        ),
        (
            'The Phoenix Project',
            'Rosnah',
            'I gave it to our finance director. For the first time we agreed on why everything was late.',
            5,
            'Helped a finance director and an IT team agree on the cause of delays.',
            0.88,
            '["devops", "communication", "management"]'::jsonb,
            1392
        ),
        (
            'The Phoenix Project',
            'Glen',
            'Good ideas in a clumsy novel. The wise mentor explains everything and the women have little to do.',
            3,
            'Good ideas wrapped in a clumsy story with underused female characters.',
            0.47,
            '["devops", "writing style", "critical"]'::jsonb,
            2088
        ),
        (
            'The Design of Everyday Things',
            'Gwen',
            'I now see badly designed doors everywhere and cannot stop pointing them out. It is the first book I recommend to new designers.',
            5,
            'Changes how you see everyday objects. The reviewer''s first recommendation for new designers.',
            0.92,
            '["design", "usability", "essential"]'::jsonb,
            714
        ),
        (
            'The Design of Everyday Things',
            'Haris',
            'The main ideas are in the first three chapters. After that it repeats itself, but those chapters are excellent.',
            4,
            'The first three chapters hold the best ideas, and the rest is repetitive.',
            0.79,
            '["design", "repetitive", "usability"]'::jsonb,
            1428
        ),
        (
            'The Design of Everyday Things',
            'Clara',
            'As a nurse I found the chapter on human error the most useful. People do not fail, systems set them up to.',
            5,
            'A nurse valued the chapter on human error and its focus on systems over blame.',
            0.9,
            '["human error", "healthcare", "systems"]'::jsonb,
            2142
        ),
        (
            'Inspired',
            'Leila',
            'It gave me the words to explain why a roadmap of features is not a strategy. Our discovery work improved within a month.',
            5,
            'Helped the reviewer argue against feature roadmaps and improve product discovery.',
            0.88,
            '["product management", "discovery", "strategy"]'::jsonb,
            976
        ),
        (
            'Inspired',
            'Anton',
            'Useful, but it describes the best companies in the world. There is little here for a team with one designer and an impatient client.',
            3,
            'Useful but idealised, with little advice for small teams or client work.',
            0.5,
            '["product management", "idealistic"]'::jsonb,
            1952
        ),
        (
            'The Mom Test',
            'Hazel',
            'Short, funny and useful the same day. I threw away my interview script and learned more in three calls than in the past three months.',
            5,
            'Short and immediately useful. Three interviews taught the reviewer more than three months of earlier work.',
            0.94,
            '["customer research", "startups", "practical"]'::jsonb,
            750
        ),
        (
            'The Mom Test',
            'Danial',
            'I should have read this before building something nobody wanted. Ask about the past, not the future.',
            5,
            'A painful lesson in asking customers about past behaviour and not future plans.',
            0.91,
            '["customer research", "startups", "lessons"]'::jsonb,
            1500
        ),
        (
            'The Mom Test',
            'Irene',
            'You can finish it in an evening. The examples are mostly about software, but the advice works for my bakery too.',
            4,
            'A one-evening read whose advice works outside software too.',
            0.8,
            '["short read", "small business"]'::jsonb,
            2250
        ),
        (
            'Atomic Habits',
            'Evelyn',
            'Simple ideas that add up when you use them for a few weeks. Putting my running shoes by the door did more than any app.',
            4,
            'Simple advice that works when applied. Small changes to surroundings beat apps.',
            0.83,
            '["habits", "self improvement", "practical"]'::jsonb,
            512
        ),
        (
            'Atomic Habits',
            'Rizal',
            'The idea of voting for the person you want to become finally got me to stop smoking. Eight months now.',
            5,
            'Its focus on identity helped the reviewer stop smoking for eight months.',
            0.9,
            '["habits", "identity", "health"]'::jsonb,
            1024
        ),
        (
            'Atomic Habits',
            'Megan',
            'Good, but it could have been a long article. The stories about sports teams are padding.',
            3,
            'Good advice that could have been much shorter.',
            0.51,
            '["habits", "repetitive", "length"]'::jsonb,
            1536
        ),
        (
            'Atomic Habits',
            'Chong',
            'I liked the summary at the end of every chapter. I photographed them and never needed to open the book again.',
            4,
            'The chapter summaries make it easy to use as a quick reference.',
            0.79,
            '["habits", "summaries", "practical"]'::jsonb,
            2048
        ),
        (
            'Atomic Habits',
            'Tessa',
            'Kind and realistic. Never miss twice is the only rule I have managed to keep all year.',
            5,
            'A kind, realistic guide. One simple rule lasted the reviewer all year.',
            0.88,
            '["habits", "motivation", "realistic"]'::jsonb,
            2560
        ),
        (
            'Deep Work',
            'Faris',
            'It pushed me to block out my mornings, and my output doubled. The advice is harder to follow if you look after small children or work in support.',
            4,
            'Protected mornings raised the reviewer''s output. The advice suits some jobs and lives better than others.',
            0.75,
            '["focus", "productivity", "work life"]'::jsonb,
            786
        ),
        (
            'Deep Work',
            'Judith',
            'Good argument, narrow examples. Nearly everyone he admires has somebody else handling the details.',
            3,
            'A good argument weakened by a narrow set of examples.',
            0.45,
            '["focus", "privilege", "critical"]'::jsonb,
            1572
        ),
        (
            'Deep Work',
            'Samir',
            'I deleted two apps and finished my thesis. I cannot prove those things are connected, but I believe it.',
            5,
            'Prompted the reviewer to remove distractions and finish their thesis.',
            0.87,
            '["focus", "study", "distraction"]'::jsonb,
            2358
        ),
        (
            'Thinking, Fast and Slow',
            'Vivian',
            'You will catch yourself making these mistakes and then make them again. Slow going, but worth every page.',
            5,
            'Shows readers their own thinking errors. Slow but worthwhile.',
            0.87,
            '["psychology", "bias", "decision making"]'::jsonb,
            804
        ),
        (
            'Thinking, Fast and Slow',
            'Hakim',
            'Some of the studies on priming have not held up well since. The parts about loss and risk are still excellent.',
            3,
            'Some of the priming research has aged badly, but the sections on loss and risk remain strong.',
            0.5,
            '["psychology", "evidence", "risk"]'::jsonb,
            1608
        ),
        (
            'Thinking, Fast and Slow',
            'Brenda',
            'Keep it to a chapter at a time or it becomes a blur. I use the outside view at work every week now.',
            4,
            'Best read a chapter at a time. One of its techniques is now part of the reviewer''s work.',
            0.72,
            '["decision making", "dense", "workplace"]'::jsonb,
            2412
        ),
        (
            'The Psychology of Money',
            'Jules',
            'Twenty short chapters and no jargon. The line between being rich and being wealthy made me cancel a car loan.',
            5,
            'Short, jargon-free chapters. One idea led the reviewer to cancel a car loan.',
            0.92,
            '["personal finance", "behaviour", "short chapters"]'::jsonb,
            658
        ),
        (
            'The Psychology of Money',
            'Azura',
            'I gave this to my younger brother with his first salary. It is about patience more than investing.',
            4,
            'A good gift for someone starting work, focused on patience more than investing.',
            0.82,
            '["personal finance", "patience", "gift"]'::jsonb,
            1315
        ),
        (
            'The Psychology of Money',
            'Conrad',
            'Pleasant, but short on actual advice. If you have read his blog you already know most of it.',
            3,
            'Pleasant but light on concrete advice, especially for regular readers of the author''s blog.',
            0.5,
            '["personal finance", "light"]'::jsonb,
            1973
        ),
        (
            'The Psychology of Money',
            'Devi',
            'It took away a lot of my shame about past mistakes with money. Kind and very clear.',
            5,
            'A kind and clear book that eased the reviewer''s shame about past mistakes.',
            0.89,
            '["personal finance", "mindset"]'::jsonb,
            2630
        ),
        (
            'The Lean Startup',
            'Marina',
            'The words have been overused since, but the original is more careful than the slogans. The chapter on what to measure saved us from fooling ourselves.',
            4,
            'More careful than the slogans it inspired. The chapter on metrics was the most useful.',
            0.74,
            '["startups", "metrics", "experimentation"]'::jsonb,
            1120
        ),
        (
            'The Lean Startup',
            'Desmond',
            'Useful ideas, dull prose. Read the first half and skim the rest.',
            3,
            'Useful ideas let down by dull writing. The first half is enough.',
            0.46,
            '["startups", "writing style"]'::jsonb,
            2240
        ),
        (
            'Zero to One',
            'Harriet',
            'Sharp and quotable, and I disagreed with about half of it. The question about which truth few people agree with you on is a great interview prompt.',
            3,
            'Sharp and quotable but divisive. One of its questions makes a great interview prompt.',
            0.52,
            '["startups", "contrarian", "ideas"]'::jsonb,
            1144
        ),
        (
            'Zero to One',
            'Bilal',
            'Short, confident and different from the usual startup advice. Read it with a critical eye.',
            4,
            'A short, confident alternative to standard startup advice, best read critically.',
            0.76,
            '["startups", "strategy", "short read"]'::jsonb,
            2288
        ),
        (
            'Sprint',
            'Olivia',
            'We followed it hour by hour and killed a bad idea on Friday that would have cost us three months. The checklists are excellent.',
            5,
            'Following the plan exactly saved the reviewer''s team three months on a bad idea.',
            0.88,
            '["design sprint", "prototyping", "teamwork"]'::jsonb,
            1168
        ),
        (
            'Sprint',
            'Mustafa',
            'A good process if you can get seven people in a room for a week. We never could, so we use pieces of it.',
            3,
            'A good process that is hard to schedule in full. Parts of it still work alone.',
            0.51,
            '["design sprint", "scheduling"]'::jsonb,
            2336
        ),
        (
            'Hooked',
            'Celine',
            'A clear model that explains why I check my phone so often. The chapter on ethics should have been longer.',
            4,
            'A clear model of habit-forming apps with too little on ethics.',
            0.7,
            '["product design", "habits", "ethics"]'::jsonb,
            1192
        ),
        (
            'Hooked',
            'Jamal',
            'It left me uneasy. The method works, and the book seems far too pleased about that.',
            2,
            'The reviewer found the method effective but was troubled by the book''s attitude to it.',
            0.29,
            '["ethics", "critical", "product design"]'::jsonb,
            2384
        ),
        (
            'Make Time',
            'Rohani',
            'I use about five of the tactics, and they have lasted a year. Pick a few, ignore the rest and do not feel guilty.',
            4,
            'A handful of its tactics lasted the reviewer a full year. Readers can safely pick and choose.',
            0.82,
            '["productivity", "practical", "time management"]'::jsonb,
            1216
        ),
        (
            'Make Time',
            'Declan',
            'Lighter and friendlier than most productivity books. The drawings help.',
            4,
            'A lighter, friendlier take on productivity with helpful drawings.',
            0.77,
            '["productivity", "light read", "illustrations"]'::jsonb,
            2432
        ),
        (
            'The Almanack of Naval Ravikant',
            'Farah',
            'A book to dip into. Some lines are wise and some are fortune cookies, and which is which depends on your day.',
            4,
            'Good for dipping into, with a mix of real wisdom and glib lines.',
            0.74,
            '["wealth", "happiness", "quotes"]'::jsonb,
            1240
        ),
        (
            'The Almanack of Naval Ravikant',
            'Stefan',
            'Mostly old posts put in order. It leaves out how much luck is involved.',
            2,
            'Feels like recycled posts and plays down the role of luck.',
            0.33,
            '["critical", "luck", "wealth"]'::jsonb,
            2480
        )
)
INSERT INTO reviews (
    book_id,
    reviewer_name,
    text,
    rating,
    summary,
    sentiment_score,
    tags,
    created_at,
    -- These rows already have a summary, so no AI job will ever run for them.
    ai_enrichment_status
)
SELECT
    inserted_books.id,
    review_data.reviewer_name,
    review_data.text,
    review_data.rating,
    review_data.summary,
    review_data.sentiment_score,
    review_data.tags,
    CURRENT_TIMESTAMP - review_data.age_hours * INTERVAL '1 hour',
    'completed'
FROM inserted_books
JOIN review_data ON inserted_books.title = review_data.book_title
ORDER BY review_data.age_hours DESC;

COMMIT;
