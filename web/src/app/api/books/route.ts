import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
    try {
        const books = db.prepare('SELECT * FROM books').all();
        return NextResponse.json(books);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch books' }, { status: 500 });
    }
}
