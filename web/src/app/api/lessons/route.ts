import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const unitId = searchParams.get('unitId');
    const bookId = searchParams.get('bookId');
    const type = searchParams.get('type');

    try {
        if (bookId && type) {
            // Fetch all lessons of a specific type for an entire book
            const lessons = db.prepare(
                `SELECT l.* FROM lessons l
                 JOIN units u ON l.unit_id = u.id
                 WHERE u.book_id = ? AND l.type = ?
                 ORDER BY l.name ASC`
            ).all(bookId, type);
            return NextResponse.json(lessons);
        }

        if (!unitId) {
            return NextResponse.json({ error: 'unitId or bookId+type is required' }, { status: 400 });
        }

        const lessons = db.prepare('SELECT * FROM lessons WHERE unit_id = ? ORDER BY name ASC').all(unitId);
        return NextResponse.json(lessons);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch lessons' }, { status: 500 });
    }
}
