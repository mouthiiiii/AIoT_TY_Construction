import { defineStore } from "pinia";
import type { EvaluateInput } from "../type/evaluate";
import { postInputInfo } from "../api/inputInfo";
import { postGetBasicInfo } from "../api/log";
import { useResultStore } from "./resultStore";
import { useToastStore } from "./toastStore";

export const useEvaluateStore = defineStore('evaluate', {
    state: (): { data: EvaluateInput, storage: number, activeBlock: number } => ({
        data: {
            projectCode: '',
            siteLocation: {
                city: '',
                district: '',
                address: ''
            },
            usage: '',
            buildingStructure: '',
            excavationMethod: '',
            retainingMeasures: '',
            buildingArea: NaN,
            siteArea: NaN,
            totalFloorArea: NaN,
            buildingBlocks: [
                {
                    name: 'A棟',
                    data: {
                        belowFloorHeight: {
                            amount: NaN,
                            foundation: NaN,
                            floorHeight: [
                                {
                                    from_: NaN,
                                    to_: NaN,
                                    height: NaN
                                }
                            ]
                        },
                        aboveFloorHeight: {
                            amount: NaN,
                            floorHeight: [
                                {
                                    from_: NaN,
                                    to_: NaN,
                                    height: NaN
                                }
                            ]
                        },
                        atticHeight: {
                            amount: NaN,
                            floorHeight: [
                                {
                                    from_: NaN,
                                    to_: NaN,
                                    height: NaN
                                }
                            ]
                        },
                    }
                }
            ],
            unitCount: NaN,
            parkingSpaces: {
                car: NaN,
                motor: NaN,
                bike: NaN
            },
        },
        storage: 0,
        activeBlock: 0
    }),
    getters: {
        filledBase: (state) => {
            const keysToCheck = [
                state.data.projectCode,
                state.data.siteLocation.city,
                state.data.siteLocation.district,
                state.data.siteLocation.address,
                state.data.usage,
                state.data.buildingStructure,
                state.data.excavationMethod,
                state.data.retainingMeasures
            ]
            return keysToCheck.reduce((count, key) => {
                return key ? count + 1 : count
            }, 0)
        },
        filledArea: (state) => {
            const keysToCheck = [
                state.data.buildingArea,
                state.data.siteArea,
                state.data.totalFloorArea,
            ]
            return keysToCheck.reduce((count, key) => {
                return key ? count + 1 : count
            }, 0)
        },
        filledFloor: (state) => {
            // const keysToCheck = [
            //     state.data.belowFloorHeight.amount,
            //     state.data.belowFloorHeight.foundation,
            //     state.data.aboveFloorHeight.amount,
            //     state.data.atticHeight.amount
            // ]
            const keysToCheck = state.data.buildingBlocks.flatMap(e => {
                return [
                    e.data.belowFloorHeight.amount,
                    e.data.belowFloorHeight.foundation,
                    e.data.aboveFloorHeight.amount,
                    e.data.atticHeight.amount
                ]
            })
            console.log(keysToCheck)
            return keysToCheck.reduce((count, key) => {
                return key ? count + 1 : count
            }, 0)
        },
        filledExtra: (state) => {
            const keysToCheck = [
                state.data.unitCount,
                state.data.parkingSpaces.car,
                state.data.parkingSpaces.motor,
                state.data.parkingSpaces.bike,
            ]
            return keysToCheck.reduce((count: number, key) => {
                return key || (typeof key === 'number' && !isNaN(key)) ? count + 1 : count
            }, 0)
        }
    },
    actions: {
        async upload() {
            const resultStore = useResultStore()
            try {
                const response = await postInputInfo(this.data)
                if (response.data.status_code === 422) {
                    throw response.data
                }
                const rawData = response.data.data
                // 轉成排序後的陣列 [[key, value], ...]
                const sorted = Object.entries(rawData).sort(
                    ([keyA], [keyB]) => Number(keyA) - Number(keyB)
                )

                resultStore.data = sorted // 賦值成陣列
                console.log(resultStore.data)
                resultStore.case_name = response.data.case_name
                resultStore.data_version = response.data.data_version as string
            } catch (error) {
                throw error
            }
        },
        async getInfo(case_name: string) {
            try {
                const response = await postGetBasicInfo({
                    case_name: case_name
                })
                this.data = response.data
                console.log(this.data)
            } catch (error) {
                console.log(error)
            }
        },
        setCity(newState: string) {
            this.data.siteLocation.city = newState
        },
        setUsage(newState: string) {
            this.data.usage = newState
        },
        setBuildingStructure(newState: string) {
            this.data.buildingStructure = newState
        },
        setExcavationMethod(newState: string) {
            this.data.excavationMethod = newState
        },
        setRetainingMeasures(newState: string) {
            this.data.retainingMeasures = newState
        },
        syncFloorHeight(floorData: {
            floorHeight: {
                from_: number,
                to_: number,
                height: number
            }[]
        }, newVal: number) {
            const floorHeight = floorData.floorHeight;

            if (!newVal || newVal === 0) {
                floorHeight[0] = {
                    from_: 0,
                    to_: NaN,
                    height: NaN
                };
                return;
            } else {
                floorHeight[0].from_ = 1;
            }

            const last = floorHeight[floorHeight.length - 1];

            // 更新最後一筆的 to_
            if (
                newVal >= last.from_ &&
                (newVal < last.to_ || !last.height || isNaN(last.height))
            ) {
                last.to_ = newVal;
            }

            // 新增一筆
            if (
                newVal > last.to_ &&
                last.height &&
                !isNaN(last.height)
            ) {
                floorHeight.push({
                    from_: last.to_ + 1,
                    to_: newVal,
                    height: NaN
                });
            }

            // 刪減多餘項目
            while (
                floorHeight.length > 1 &&
                newVal < floorHeight[floorHeight.length - 1].from_
            ) {
                floorHeight.pop();
                floorHeight[floorHeight.length - 1].to_ = newVal;
            }
        },
        floorChange(position: string, index: number, val: number) {
            let target
            switch (position) {
                case 'below':
                    target = this.data.buildingBlocks[this.activeBlock].data.belowFloorHeight
                    if (val > target.amount) {
                        target.floorHeight[index].to_ = this.storage
                        // TODO 補上 toast 提示樓層書寫超過總樓層上限，取消該次輸入
                        return
                    }
                    if (val < target.floorHeight[index].from_) {
                        // TODO 補上 toast 提示樓層書寫不合法，取消該次輸入
                        target.floorHeight[index].to_ = this.storage
                        return
                    }
                    if (index === target.floorHeight.length - 1 &&
                        val < target.amount
                    ) {
                        // 當輸入的對象是最後一項，且其值小於總樓層數時
                        target.floorHeight.push({
                            from_: val + 1,
                            to_: target.amount,
                            height: NaN
                        })
                        return
                    }
                    if (val > this.storage) {
                        // 改變值 > 初始值
                        while (val >= target.floorHeight[index + 1].to_) {
                            // 改變值 >= 下一項的 to_
                            if (target.floorHeight.length === index + 1) {
                                break;
                            } else {

                                target.floorHeight.splice(index + 1, 1)
                            }
                        }
                        target.floorHeight[index + 1].from_ = val + 1
                    }
                    if (val < this.storage) {
                        // 改變值 < 初始值
                        target.floorHeight.splice(index + 1, 0, {
                            from_: val + 1,
                            to_: target.floorHeight[index + 1].from_ - 1,
                            height: NaN
                        })
                    }
                    break;
                case 'above':
                    target = this.data.buildingBlocks[this.activeBlock].data.aboveFloorHeight
                    if (val > target.amount) {
                        target.floorHeight[index].to_ = this.storage
                        // TODO 補上 toast 提示樓層書寫超過總樓層上限，取消該次輸入
                        return
                    }
                    if (val < target.floorHeight[index].from_) {
                        // TODO 補上 toast 提示樓層書寫不合法，取消該次輸入
                        target.floorHeight[index].to_ = this.storage
                        return
                    }
                    if (index === target.floorHeight.length - 1 &&
                        val < target.amount
                    ) {
                        // 當輸入的對象是最後一項，且其值小於總樓層數時
                        target.floorHeight.push({
                            from_: val + 1,
                            to_: target.amount,
                            height: NaN
                        })
                        return
                    }
                    if (val > this.storage) {
                        // 改變值 > 初始值
                        while (val >= target.floorHeight[index + 1].to_) {
                            // 改變值 >= 下一項的 to_
                            if (target.floorHeight.length === index + 1) {
                                break;
                            } else {

                                target.floorHeight.splice(index + 1, 1)
                            }
                        }
                        target.floorHeight[index + 1].from_ = val + 1
                    }
                    if (val < this.storage) {
                        // 改變值 < 初始值
                        target.floorHeight.splice(index + 1, 0, {
                            from_: val + 1,
                            to_: target.floorHeight[index + 1].from_ - 1,
                            height: NaN
                        })
                    }
                    break;
                case 'attic':
                    target = this.data.buildingBlocks[this.activeBlock].data.atticHeight
                    if (val > target.amount) {
                        target.floorHeight[index].to_ = this.storage
                        // TODO 補上 toast 提示樓層書寫超過總樓層上限，取消該次輸入
                        return
                    }
                    if (val < target.floorHeight[index].from_) {
                        // TODO 補上 toast 提示樓層書寫不合法，取消該次輸入
                        target.floorHeight[index].to_ = this.storage
                        return
                    }
                    if (index === target.floorHeight.length - 1 &&
                        val < target.amount
                    ) {
                        // 當輸入的對象是最後一項，且其值小於總樓層數時
                        target.floorHeight.push({
                            from_: val + 1,
                            to_: target.amount,
                            height: NaN
                        })
                        return
                    }
                    if (val > this.storage) {
                        // 改變值 > 初始值
                        while (val >= target.floorHeight[index + 1].to_) {
                            // 改變值 >= 下一項的 to_
                            if (target.floorHeight.length === index + 1) {
                                break;
                            } else {

                                target.floorHeight.splice(index + 1, 1)
                            }
                        }
                        target.floorHeight[index + 1].from_ = val + 1
                    }
                    if (val < this.storage) {
                        // 改變值 < 初始值
                        target.floorHeight.splice(index + 1, 0, {
                            from_: val + 1,
                            to_: target.floorHeight[index + 1].from_ - 1,
                            height: NaN
                        })
                    }
                    break;
                default:
                    break;
            }
        },
        floorMerge(position: string, index: number) {
            switch (position) {
                case 'below':
                    this.data.buildingBlocks[this.activeBlock].data.belowFloorHeight.floorHeight[index].to_ = this.data.buildingBlocks[this.activeBlock].data.belowFloorHeight.floorHeight[index + 1].to_
                    this.data.buildingBlocks[this.activeBlock].data.belowFloorHeight.floorHeight.splice(index + 1, 1)
                    break;
                case 'above':
                    this.data.buildingBlocks[this.activeBlock].data.aboveFloorHeight.floorHeight[index].to_ = this.data.buildingBlocks[this.activeBlock].data.aboveFloorHeight.floorHeight[index + 1].to_
                    this.data.buildingBlocks[this.activeBlock].data.aboveFloorHeight.floorHeight.splice(index + 1, 1)
                    break;
                case 'attic':
                    this.data.buildingBlocks[this.activeBlock].data.atticHeight.floorHeight[index].to_ = this.data.buildingBlocks[this.activeBlock].data.atticHeight.floorHeight[index + 1].to_
                    this.data.buildingBlocks[this.activeBlock].data.atticHeight.floorHeight.splice(index + 1, 1)
                    break;
                default: break;
            }
        },
        floorInsert(position: string, floor: {
            from_: number,
            to_: number,
            height: number
        }) {
            const copiedFloor = { ...floor }
            if (floor.from_ > floor.to_) {
                // TODO toast 提示輸入不合法
                return
            }
            let i: number = 0;
            let current: {
                from_: number,
                to_: number,
                height: number
            }[] = []
            switch (position) {
                case 'below':
                    if (floor.to_ > this.data.buildingBlocks[this.activeBlock].data.belowFloorHeight.amount) {
                        // TODO toast 提示輸入不合法
                        return
                    }
                    current = this.data.buildingBlocks[this.activeBlock].data.belowFloorHeight.floorHeight;

                    break;
                case 'above':
                    if (floor.to_ > this.data.buildingBlocks[this.activeBlock].data.aboveFloorHeight.amount) {
                        // TODO toast 提示輸入不合法
                        return
                    }
                    current = this.data.buildingBlocks[this.activeBlock].data.aboveFloorHeight.floorHeight;
                    break;
                case 'attic':
                    if (floor.to_ > this.data.buildingBlocks[this.activeBlock].data.atticHeight.amount) {
                        // TODO toast 提示輸入不合法
                        return
                    }
                    current = this.data.buildingBlocks[this.activeBlock].data.atticHeight.floorHeight;
                    break;
                default: break;
            }
            while (i < current.length) {
                if (floor.from_ > current[i].to_) {
                    // 當輸入的 from_ 大於遍歷的 to_ => 往下一項檢查
                    i++
                    continue;
                } else {
                    let log = 0, len = current.length
                    if (floor.from_ === current[i].from_) {
                        current.splice(i, 1, copiedFloor, {
                            from_: Number(JSON.stringify(floor.to_)) + 1,
                            to_: current[i].to_,
                            height: current[i].height
                        })
                        for (i; i <= len; i++) {
                            // if (!current[i]) return
                            if (current[i].from_ > current[i].to_) {

                                console.log('test', current[i])
                                log = current[i].from_
                                current.splice(i, 1)
                                current[i].from_ = log
                                i--
                            }
                        }
                        break;
                    }
                    if (floor.from_ > current[i].from_) {
                        if (floor.to_ >= current[i].to_) {
                            current.splice(i, 1, {
                                from_: current[i].from_,
                                to_: Number(JSON.stringify(floor.from_)) - 1,
                                height: current[i].height
                            }, copiedFloor)
                            current[i + 2].from_ = copiedFloor.to_ + 1

                        } else {
                            current.splice(i, 1, {
                                from_: current[i].from_,
                                to_: Number(JSON.stringify(floor.from_)) - 1,
                                height: current[i].height
                            }, copiedFloor, {
                                from_: copiedFloor.to_ + 1,
                                to_: current[i].to_,
                                height: current[i].height
                            })
                        }
                        for (i; i <= len; i++) {
                            // if (!current[i]) return
                            if (current[i].from_ > current[i].to_) {

                                console.log('test', current[i])
                                log = current[i].from_
                                current.splice(i, 1)
                                current[i].from_ = log
                                i--
                            }
                        }
                        break;
                    }
                }
            }
        },
        newBuildingBlock(name: string) {
            this.data.buildingBlocks = [...this.data.buildingBlocks, {
                name: name,
                data: {
                    belowFloorHeight: {
                        amount: NaN,
                        foundation: NaN,
                        floorHeight: [
                            {
                                from_: NaN,
                                to_: NaN,
                                height: NaN
                            }
                        ]
                    },
                    aboveFloorHeight: {
                        amount: NaN,
                        floorHeight: [
                            {
                                from_: NaN,
                                to_: NaN,
                                height: NaN
                            }
                        ]
                    },
                    atticHeight: {
                        amount: NaN,
                        floorHeight: [
                            {
                                from_: NaN,
                                to_: NaN,
                                height: NaN
                            }
                        ]
                    },
                }
            }]
        },
        buildingBlockRename(index: number, name: string) {
            this.data.buildingBlocks[index].name = name
            const toastStore = useToastStore()
            toastStore.update({
                text: '重新命名成功',
                status: 'success',
                life: 10000
            })
        },
        blockChange(index: number) {
            this.activeBlock = index
            console.log('activeBlock:', index)
        },
        blockDelete(index: number) {
            if (index === this.activeBlock) {
                this.activeBlock--
            }
            this.data.buildingBlocks.splice(index, 1)
            const toastStore = useToastStore()
            toastStore.update({
                text: '刪除成功',
                status: 'success',
                life: 10000
            })
        },
        storageUpdate(data: number) {
            this.storage = data
        },
        reset() {
            this.data = {
                projectCode: '',
                siteLocation: {
                    city: '',
                    district: '',
                    address: ''
                },
                usage: '',
                buildingStructure: '',
                excavationMethod: '',
                retainingMeasures: '',
                buildingArea: NaN,
                siteArea: NaN,
                totalFloorArea: NaN,
                buildingBlocks: [
                    {
                        name: 'A棟',
                        data: {
                            belowFloorHeight: {
                                amount: NaN,
                                foundation: NaN,
                                floorHeight: [
                                    {
                                        from_: NaN,
                                        to_: NaN,
                                        height: NaN
                                    }
                                ]
                            },
                            aboveFloorHeight: {
                                amount: NaN,
                                floorHeight: [
                                    {
                                        from_: NaN,
                                        to_: NaN,
                                        height: NaN
                                    }
                                ]
                            },
                            atticHeight: {
                                amount: NaN,
                                floorHeight: [
                                    {
                                        from_: NaN,
                                        to_: NaN,
                                        height: NaN
                                    }
                                ]
                            },
                        }
                    }
                ],

                unitCount: NaN,
                parkingSpaces: {
                    car: NaN,
                    motor: NaN,
                    bike: NaN
                },
            }
        }
    }
})