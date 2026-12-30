import { NextResponse, type NextRequest } from 'next/server';
import { getThisWeekEvents } from '@/lib/seoul';

/** 중복 없이 가나다순으로 정리해요. */
const uniqueSorted = (values: string[]) =>
    [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko'));

export async function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const gu = params.get('gu');
    const category = params.get('category');
    const freeOnly = params.get('free') === 'true';
    const query = params.get('q')?.trim() ?? '';

    try {
        const all = await getThisWeekEvents();

        const events = all.filter((event) => {
            if (gu && event.district !== gu) return false;
            if (category && event.category !== category) return false;
            if (freeOnly && !event.isFree) return false;
            if (query && !event.title.includes(query)) return false;
            return true;
        });

        return NextResponse.json({
            events,
            districts: uniqueSorted(all.map((event) => event.district)),
            categories: uniqueSorted(all.map((event) => event.category)),
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: '행사 정보를 불러오지 못했어요.' }, { status: 502 });
    }
}