import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get('lessonId');

    if (!lessonId) {
        return NextResponse.json({ error: 'lessonId is required' }, { status: 400 });
    }

    try {
        const segments = db.prepare('SELECT * FROM segments WHERE lesson_id = ? ORDER BY start_ms ASC').all(lessonId);
        return NextResponse.json(segments);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch segments' }, { status: 500 });
    }
}
