export async function searchBooks(req, res) {
    const q = req.query.q;

    if (typeof q !== 'string' || !q.trim()) {
        return res.status(400).json({
            error: 'Search query is required'
        });
    }

    try {
        const response = await fetch(
            `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=10`,
            {
                signal: AbortSignal.timeout(5000)
            }
        );

        if (!response.ok) {
            throw new Error('External API failed');
        }

        const result = await response.json();

        const books = result.docs.map(book => ({
            title: book.title,
            author: book.author_name?.[0] || 'Unknown',
            year: book.first_publish_year || null
        }));

        return res.json(books);
    } catch {
        return res.status(502).json({
            error: 'External API unavailable'
        });
    }
}