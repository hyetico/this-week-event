export type SeoulEventRaw = {
    CODENAME: string;
    GUNAME: string;
    TITLE: string;
    DATE: string;
    PLACE: string;
    USE_TRGT: string;
    USE_FEE: string;
    MAIN_IMG: string;
    STRTDATE: string;
    END_DATE: string;
    IS_FREE: string;
    HMPG_ADDR: string;
    PRO_TIME: string;
};

export type SeoulEvent = {
    id: string;
    title: string;
    category: string;
    district: string;
    place: string;
    startDate: string; // 2027-01-05
    endDate: string;
    period: string; // 2027-01-05~2027-01-31
    time: string;
    fee: string;
    target: string;
    isFree: boolean;
    imageUrl: string;
    detailUrl: string;
};