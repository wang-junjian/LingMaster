import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const bookId = searchParams.get('bookId');

    try {
        let query = 'SELECT * FROM units';
        const params = [];

        if (bookId) {
            query += ' WHERE book_id = ?';
            params.push(bookId);
        }

        const units = db.prepare(query).all(...params);

        // Sort units: Welcome Unit first, then Unit 1, Unit 2..., then Workbook U1, U2...
        units.sort((a: any, b: any) => {
            const nameA = a.name.toLowerCase();
            const nameB = b.name.toLowerCase();

            // Welcome Unit always first
            if (nameA.includes('welcome')) return -1;
            if (nameB.includes('welcome')) return 1;

            // Determine group: regular Unit = 0, Workbook = 1
            const groupA = nameA.startsWith('workbook') ? 1 : 0;
            const groupB = nameB.startsWith('workbook') ? 1 : 0;

            if (groupA !== groupB) return groupA - groupB;

            const numA = parseInt(nameA.replace(/\D/g, '')) || 999;
            const numB = parseInt(nameB.replace(/\D/g, '')) || 999;

            return numA - numB;
        });

        return NextResponse.json(units);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch units' }, { status: 500 });
    }
}
