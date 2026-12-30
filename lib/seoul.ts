import type { SeoulEvent, SeoulEventRaw } from './types';
import { cacheLife } from 'next/cache';

const BASE_URL = 'http://openapi.seoul.go.kr:8088';

/** 빈 값이면 '', 있으면 앞뒤 빈칸을 지워요. */
const clean = (value?: string | null) => (value ?? '').trim();

/** 원본 한 줄 → 화면용 행사 한 개 */
function toEvent(raw: SeoulEventRaw): SeoulEvent | null {
    // 고유 id가 없어서 문화포털 주소의 cultcode 숫자를 id로 써요.
    const id = clean(raw.HMPG_ADDR).match(/cultcode=(\d+)/)?.[1];
    if (!id) return null;

    return {
        id,
        title: clean(raw.TITLE),
        category: clean(raw.CODENAME),
        district: clean(raw.GUNAME),
        place: clean(raw.PLACE),
        startDate: clean(raw.STRTDATE).slice(0, 10),
        endDate: clean(raw.END_DATE).slice(0, 10),
        period: clean(raw.DATE),
        time: clean(raw.PRO_TIME),
        fee: clean(raw.USE_FEE),
        target: clean(raw.USE_TRGT),
        isFree: clean(raw.IS_FREE) === '무료',
        imageUrl: clean(raw.MAIN_IMG),
        detailUrl: clean(raw.HMPG_ADDR),
    };
}

/** 서울시 API에서 행사 1,000개를 받아 와요. 6시간 동안은 다시 부르지 않아요. */
export async function getEvents(): Promise<SeoulEvent[]> {
    const key = process.env.SEOUL_API_KEY;
    if (!key) throw new Error('SEOUL_API_KEY 환경 변수가 없어요.');

    const res = await fetch(`${BASE_URL}/${key}/json/culturalEventInfo/1/1000/`, {
        next: { revalidate: 21600 },
    });
    if (!res.ok) throw new Error(`서울시 API 응답 오류: ${res.status}`);

    const data = await res.json();
    const body = data.culturalEventInfo;
    if (!body) throw new Error(data.RESULT?.MESSAGE ?? '서울시 API 응답을 읽을 수 없어요.');

    return (body.row as SeoulEventRaw[])
        .map(toEvent)
        .filter((event): event is SeoulEvent => event !== null);
}

/** 한국 시간 기준 이번 주 월요일~일요일 날짜를 'YYYY-MM-DD'로 돌려줘요. */
export function getThisWeekRange(today = new Date()) {
    const kst = new Date(today.toLocaleString('en-US', { timeZone: 'Asia/Seoul' }));
    const monday = new Date(kst);
    monday.setDate(kst.getDate() - ((kst.getDay() + 6) % 7));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const format = (d: Date) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    return { start: format(monday), end: format(sunday) };
}

/** 이번 주에 하루라도 열리는 행사만 골라요. */
export async function getThisWeekEvents(): Promise<SeoulEvent[]> {
    'use cache';
    cacheLife('hours'); // 몇 시간마다 다시 계산

    const { start, end } = getThisWeekRange();
    const events = await getEvents();
    return events.filter((event) => event.startDate <= end && event.endDate >= start);
}

/** id로 행사 하나를 찾아요. 없으면 undefined */
export async function getEventById(id: string): Promise<SeoulEvent | undefined> {
    const events = await getEvents();
    return events.find((event) => event.id === id);
}