BEGIN;

-- Reset app content tables for repeatable local reseeding.
-- Leave users intact so the seeded admin account and any auth setup survive.
TRUNCATE TABLE reviews, books RESTART IDENTITY CASCADE;

WITH inserted_books AS (
    INSERT INTO books (title, author, description, cover_image_url)
    VALUES
        (
            'Clean Code',
            'Robert C. Martin',
            'A practical guide to writing readable, maintainable software.',
            'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg?default=false'
        ),
        (
            'The Pragmatic Programmer',
            'Andrew Hunt & David Thomas',
            'A classic book on practical habits, mindset, and long-term craft.',
            'https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg?default=false'
        ),
        (
            'Refactoring',
            'Martin Fowler',
            'Patterns and techniques for improving existing code safely.',
            'https://covers.openlibrary.org/b/isbn/9780134757599-L.jpg?default=false'
        ),
        (
            'Atomic Habits',
            'James Clear',
            'A clear framework for building good habits and breaking bad ones.',
            'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg?default=false'
        ),
        (
            'Deep Work',
            'Cal Newport',
            'Strategies for doing focused work in a distracted world.',
            'https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg?default=false'
        ),
        (
            'Thinking, Fast and Slow',
            'Daniel Kahneman',
            'An exploration of judgment, bias, and human decision-making.',
            'https://covers.openlibrary.org/b/isbn/9780374275631-L.jpg?default=false'
        ),
        (
            'The Design of Everyday Things',
            'Don Norman',
            'A foundational book on usability, feedback, and product design.',
            'https://covers.openlibrary.org/b/isbn/9780465050659-L.jpg?default=false'
        ),
        (
            'Eloquent JavaScript',
            'Marijn Haverbeke',
            'A modern introduction to JavaScript and programming fundamentals.',
            'https://covers.openlibrary.org/b/isbn/9781593279509-L.jpg?default=false'
        ),
        (
            'You Don''t Know JS Yet',
            'Kyle Simpson',
            'A deep dive into the language mechanics behind JavaScript.',
            NULL
        ),
        (
            'Designing Data-Intensive Applications',
            'Martin Kleppmann',
            'A thorough guide to data systems, tradeoffs, and distributed architecture.',
            'https://covers.openlibrary.org/b/isbn/9781449373320-L.jpg?default=false'
        ),
        (
            'The Psychology of Money',
            'Morgan Housel',
            'Short stories about behavior, risk, wealth, and long-term thinking.',
            'https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg?default=false'
        ),
        (
            'Hooked',
            'Nir Eyal',
            'A product framework for building habit-forming digital experiences.',
            'https://covers.openlibrary.org/b/isbn/9781591847786-L.jpg?default=false'
        ),
        (
            'Sprint',
            'Jake Knapp, John Zeratsky & Braden Kowitz',
            'A five-day process for solving problems and testing ideas quickly.',
            'https://covers.openlibrary.org/b/isbn/9781501121746-L.jpg?default=false'
        ),
        (
            'The Lean Startup',
            'Eric Ries',
            'A playbook for iterative product development and validated learning.',
            'https://covers.openlibrary.org/b/isbn/9780307887894-L.jpg?default=false'
        ),
        (
            'Zero to One',
            'Peter Thiel',
            'A sharp, opinionated perspective on startups and creating new markets.',
            'https://covers.openlibrary.org/b/isbn/9780804139298-L.jpg?default=false'
        ),
        (
            'The Almanack of Naval Ravikant',
            'Eric Jorgenson',
            'Collected wisdom on leverage, decision-making, wealth, and happiness.',
            'https://covers.openlibrary.org/b/isbn/9781544514222-L.jpg?default=false'
        ),
        (
            'The Mom Test',
            'Rob Fitzpatrick',
            'A short guide to asking better customer research questions.',
            'https://covers.openlibrary.org/b/isbn/9781492180746-L.jpg?default=false'
        ),
        (
            'Make Time',
            'Jake Knapp & John Zeratsky',
            'Practical tactics for controlling attention and designing better days.',
            'https://covers.openlibrary.org/b/isbn/9780525572428-L.jpg?default=false'
        ),
        (
            'The Phoenix Project',
            'Gene Kim, Kevin Behr & George Spafford',
            'A novel that explains DevOps, flow, and operational bottlenecks.',
            'https://covers.openlibrary.org/b/isbn/9780988262591-L.jpg?default=false'
        ),
        (
            'Inspired',
            'Marty Cagan',
            'A guide to building product teams that create products customers love.',
            'https://covers.openlibrary.org/b/isbn/9781119387503-L.jpg?default=false'
        )
    RETURNING id, title
)
INSERT INTO reviews (
    book_id,
    reviewer_name,
    text,
    rating,
    summary,
    sentiment_score,
    tags,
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
    -- These rows already have a summary, so no AI job will ever run for them.
    'completed'
FROM inserted_books
JOIN (
    VALUES
        (
            'Clean Code',
            'Alice',
            'This book still pushes me to simplify code and name things better every time I revisit it.',
            5,
            'A strong reminder to write code that other people can live with.',
            0.94,
            '["clean code", "software craftsmanship", "best practices"]'::jsonb
        ),
        (
            'Clean Code',
            'Bob',
            'Some examples feel dated, but the discipline around readability is still useful.',
            4,
            'Valuable principles, even if some specifics show their age.',
            0.66,
            '["readability", "legacy code", "engineering habits"]'::jsonb
        ),
        (
            'The Pragmatic Programmer',
            'Charlie',
            'One of the rare technical books that changes how you think about your career and daily work.',
            5,
            'Practical advice with unusually long shelf life.',
            0.92,
            '["career growth", "pragmatism", "software development"]'::jsonb
        ),
        (
            'Refactoring',
            'Dana',
            'The catalog of refactorings is great, but the real value is learning to improve systems incrementally.',
            5,
            'A high-signal guide for safer code improvement.',
            0.88,
            '["refactoring", "code quality", "maintainability"]'::jsonb
        ),
        (
            'Atomic Habits',
            'Evelyn',
            'Simple ideas, but they compound when you actually apply them for a few weeks.',
            4,
            'Accessible habit advice with clear systems thinking.',
            0.82,
            '["habits", "self-improvement", "systems"]'::jsonb
        ),
        (
            'Deep Work',
            'Farid',
            'A useful push to protect focused time, even if not every rule fits modern team work.',
            4,
            'Strong case for concentration in a noisy environment.',
            0.73,
            '["focus", "productivity", "attention"]'::jsonb
        ),
        (
            'The Design of Everyday Things',
            'Grace',
            'This made me notice confusing affordances everywhere, from doors to dashboards.',
            5,
            'A foundational usability book that sharpens product instincts.',
            0.91,
            '["ux", "design", "usability"]'::jsonb
        ),
        (
            'Eloquent JavaScript',
            'Hana',
            'Dense in parts, but it rewards careful reading and hands-on practice.',
            4,
            'A solid JavaScript book for readers willing to work through it.',
            0.69,
            '["javascript", "programming fundamentals", "practice"]'::jsonb
        ),
        (
            'Designing Data-Intensive Applications',
            'Irfan',
            'Heavy, but excellent. It helped me reason more clearly about consistency, storage, and scale.',
            5,
            'A demanding but extremely worthwhile systems book.',
            0.93,
            '["distributed systems", "databases", "architecture"]'::jsonb
        ),
        (
            'The Psychology of Money',
            'Jules',
            'Short chapters, sharp stories, and a good reminder that behavior matters more than spreadsheets.',
            5,
            'Memorable lessons about wealth and decision-making.',
            0.90,
            '["money", "behavior", "decision making"]'::jsonb
        ),
        (
            'The Phoenix Project',
            'Kai',
            'A little theatrical, but it makes operational bottlenecks and team dependencies easy to understand.',
            4,
            'A readable DevOps primer wrapped in a workplace story.',
            0.76,
            '["devops", "operations", "team workflow"]'::jsonb
        ),
        (
            'Inspired',
            'Lina',
            'Useful for understanding what strong product teams do differently, especially around discovery.',
            5,
            'Great product management perspective with practical framing.',
            0.89,
            '["product management", "discovery", "teamwork"]'::jsonb
        )
) AS review_data (
    book_title,
    reviewer_name,
    text,
    rating,
    summary,
    sentiment_score,
    tags
)
    ON inserted_books.title = review_data.book_title;

COMMIT;
