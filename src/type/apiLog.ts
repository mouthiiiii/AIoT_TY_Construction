export interface ModifyData {
    case_name: string,
    data_version: number,
    note?: string
}

export interface ListRecords {
    start_date: string,
    end_date: string,
    rank?: number,
    search_word?: string
}

export interface ListDataVersions {
    case_name: string
}

export interface PriceTableTarget {
    case_name: string,
    version: number
}

export interface RenderListRecords {
    add_time: string,
    address: string,
    case_name: string,
    structures: string,
    usage: string,
    _id: string
}