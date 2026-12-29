export interface EvaluateInput {
    projectCode: string,
    siteLocation: {
        city: string,
        district: string,
        address: string
    },
    usage: string,
    buildingStructure: string,
    excavationMethod: string,
    retainingMeasures: string,
    buildingArea: number,
    siteArea: number,
    totalFloorArea: number,
    buildingBlocks: {
        name: string,
        data: {
            belowFloorHeight: {
            amount: number,
            foundation: number,
            floorHeight: {
                from_: number,
                to_: number,
                height: number
            }[]
        },
        aboveFloorHeight: {
            amount: number,
            floorHeight: {
                from_: number,
                to_: number,
                height: number
            }[]
        },
        atticHeight: {
            amount: number,
            floorHeight: {
                from_: number,
                to_: number,
                height: number
            }[]
        },}
    }[],
    parkingSpaces: {
        car: number,
        motor: number,
        bike: number
    },
    unitCount: number | string,
}

export const allFieldKeys = [
    'projectCode',
    'siteLocation',
    'usage',
    'buildingStructure',
    'excavationMethod',
    'retainingMeasures',
    'buildingArea',
    'siteArea',
    'totalFloorArea',
    'belowFloorHeight',
    'aboveFloorHeight',
    'atticHeight',
    'unitCount',
    'parkingSpaces'
] as const

export type FieldKey = typeof allFieldKeys[number]
