<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useEvaluateStore } from '../stores/evaluateStore';
import Select from './Select.vue';

defineProps<{
    height: string
}>()
const evaluateStore = useEvaluateStore()

const activeBlockIndex = ref<number>(0)

const base = ref<HTMLDivElement | null>(null)
const area = ref<HTMLDivElement | null>(null)
const belowFloor = ref<HTMLDivElement | null>(null)
const aboveFloor = ref<HTMLDivElement | null>(null)
const attic = ref<HTMLDivElement | null>(null)
const other = ref<HTMLDivElement | null>(null)

const blockList = computed(() => {
    return evaluateStore.data.buildingBlocks.map((e) => {
        return e.name
    })
})

const emitsHandleBlock = (_e: string, index: number) => {
    activeBlockIndex.value = index
}
// const activePart = ref<string>(partList[0])

// const active = (part: string) => {
//     activePart.value = part
//     let el
//     switch(activePart.value) {
//         case '基本資料':
//             el = document.getElementById('base')
//             break;
//         case '面積計算':
//             el = document.getElementById('area')
//             break;
//         case '地下樓層':
//             el = document.getElementById('belowFloor')
//             break;
//         case '地上樓層':
//             el = document.getElementById('aboveFloor')
//             break;
//         case '頂樓樓層':
//             el = document.getElementById('attic')
//             break;
//         case '其他資訊':
//             el = document.getElementById('other')
//             break;
//         default: break;
//     }
//     // if(el) {
//     //     el.scrollIntoView({
//     //         behavior: 'smooth',
//     //         block: 'center'
//     //     })
//     // }
// }


// onMounted(() => {
//   observer = new IntersectionObserver(
//     (entries) => {
//       entries.forEach(entry => {
//         if (entry.isIntersecting) {
//           console.log('✅ 目標進入畫面')
//         } else {
//           console.log('❌ 目標離開畫面')
//         }
//       })
//     },
//     {
//       threshold: 0.5 // 可視範圍超過 50% 才算進入
//     }
//   )

//   if (base.value) {
//     observer.observe(base.value)
//   }
//   if (area.value) {
//     observer.observe(area.value)
//   }
//   if (belowFloor.value) {
//     observer.observe(belowFloor.value)
//   }
//   if (aboveFloor.value) {
//     observer.observe(aboveFloor.value)
//   }
//   if (attic.value) {
//     observer.observe(attic.value)
//   }
//   if (other.value) {
//     observer.observe(other.value)
//   }

// })

// onUnmounted(() => {

//   if (base.value) {
//     observer.unobserve(base.value)
//   }
//   if (area.value) {
//     observer.unobserve(area.value)
//   }
//   if (belowFloor.value) {
//     observer.unobserve(belowFloor.value)
//   }
//   if (aboveFloor.value) {
//     observer.unobserve(aboveFloor.value)
//   }
//   if (attic.value) {
//     observer.unobserve(attic.value)
//   }
//   if (other.value) {
//     observer.unobserve(other.value)
//   }
// })

</script>
<template>
    <div class="info-card">
        <!-- <div class="card-header">
            <ul class="nav">
                <li v-for="part in partList" :style="{
                    color: activePart === part?'var(--brand-05)':''
                }">
                    <button type="button" @click="active(part)">{{ part }}</button>
                </li>
            </ul>
        </div> -->
        <div class="card-content" :style="{
            height: height
        }">
            <ul class="info-wrapper" ref="base" id="base">
                <li class="info-title">基本資料</li>
                <li class="info">
                    <div class="info-key">建案代號</div>
                    <div class="info-value">{{ evaluateStore.data.projectCode }}</div>
                </li>
                <li class="info">
                    <div class="info-key">基地位置</div>
                    <div class="info-value">
                        {{ evaluateStore.data.siteLocation.city }}
                        {{ evaluateStore.data.siteLocation.district }}
                        {{ evaluateStore.data.siteLocation.address }}
                    </div>
                </li>
                <li class="info">
                    <div class="info-key">用途</div>
                    <div class="info-value">{{ evaluateStore.data.usage }}</div>
                </li>
                <li class="info">
                    <div class="info-key">建築結構</div>
                    <div class="info-value">{{ evaluateStore.data.buildingStructure }}</div>
                </li>
                <li class="info">
                    <div class="info-key">開挖工法</div>
                    <div class="info-value">{{ evaluateStore.data.excavationMethod }}</div>
                </li>
                <li class="info">
                    <div class="info-key">地下室擋土措施</div>
                    <div class="info-value">{{ evaluateStore.data.retainingMeasures }}</div>
                </li>
            </ul>

            <ul class="info-wrapper" ref="area" id="area">
                <li class="info-title">面積計算</li>
                <li class="info">
                    <div class="info-key">建築面積</div>
                    <div class="info-value">{{ evaluateStore.data.buildingArea }}</div>
                </li>
                <li class="info">
                    <div class="info-key">基地面積</div>
                    <div class="info-value">{{ evaluateStore.data.siteArea }}</div>
                </li>
                <li class="info">
                    <div class="info-key">總樓地板面積</div>
                    <div class="info-value">{{ evaluateStore.data.totalFloorArea }}</div>
                </li>
            </ul>
            <ul class="info-wrapper">
                <div class="info-header">
                    <div class="info-title">樓層資料</div>
                    <Select class="block-select" :option="blockList" placeholder="" :activeValue="blockList[activeBlockIndex]" @value="emitsHandleBlock" />
                </div>
            </ul>
            <ul class="info-wrapper" ref="belowFloor" id="belowFloor">
                <li class="info-title floor-title">地下樓層資料</li>
                <li class="info">
                    <div class="info-key">樓層數</div>
                    <div class="info-value">{{ evaluateStore.data.buildingBlocks[activeBlockIndex].data.belowFloorHeight.amount }}</div>
                </li>
                <li class="info">
                    <div class="info-key">筏基層高度</div>
                    <div class="info-value">{{ evaluateStore.data.buildingBlocks[activeBlockIndex].data.belowFloorHeight.foundation }}</div>
                </li>
                <li class="info" v-for="floor in evaluateStore.data.buildingBlocks[activeBlockIndex].data.belowFloorHeight.floorHeight">
                    <div class="info-key">{{ floor.from_ === floor.to_ ? 'B'+floor.from_+'F':'B'+floor.from_+'F~B'+floor.to_+'F' }}高度</div>
                    <div class="info-value">{{ floor.height }}CM</div>
                </li>
                
            </ul>

            <ul class="info-wrapper" ref="aboveFloor" id="aboveFloor">
                <li class="info-title floor-title">地上樓層資料</li>
                <li class="info">
                    <div class="info-key">樓層數</div>
                    <div class="info-value">{{ evaluateStore.data.buildingBlocks[activeBlockIndex].data.aboveFloorHeight.amount }}</div>
                </li>
                <li class="info" v-for="floor in evaluateStore.data.buildingBlocks[activeBlockIndex].data.aboveFloorHeight.floorHeight">
                    <div class="info-key">{{ floor.from_ === floor.to_ ? floor.from_+'F':floor.from_+'F~'+floor.to_+'F' }}高度</div>
                    <div class="info-value">{{ floor.height }}CM</div>
                </li>
            </ul>

            <ul class="info-wrapper" ref="attic" id="attic">
                <li class="info-title floor-title">頂樓樓層資料</li>
                <li class="info">
                    <div class="info-key">樓層數</div>
                    <div class="info-value">{{ evaluateStore.data.buildingBlocks[activeBlockIndex].data.atticHeight.amount }}</div>
                </li>
                <li class="info" v-for="floor in evaluateStore.data.buildingBlocks[activeBlockIndex].data.atticHeight.floorHeight">
                    <div class="info-key">{{ floor.from_ === floor.to_ ? 'R'+floor.from_+'F':'R'+floor.from_+'F~R'+floor.to_+'F' }}高度</div>
                    <div class="info-value">{{ floor.height }}CM</div>
                </li>
            </ul>

            <ul class="info-wrapper" ref="other" id="other">
                <li class="info-title">其他資訊</li>
                <li class="info">
                    <div class="info-key">戶數</div>
                    <div class="info-value">{{ evaluateStore.data.unitCount }}</div>
                </li>
                <li class="info">
                    <div class="info-key">停車位</div>
                    <div class="info-value">
                        汽車{{ evaluateStore.data.parkingSpaces.car }}輛、
                        機車{{ evaluateStore.data.parkingSpaces.motor }}輛、
                        腳踏車{{ evaluateStore.data.parkingSpaces.bike }}輛
                    </div>
                </li>
            </ul>
        </div>
    </div>
</template>
<style lang="scss" scoped>
.info-card {
    margin-bottom: 24px;
    border-radius: 8px;
    overflow: hidden;
    .card-header {
        height: 48px;
        background: var(--neutral-00);
        box-shadow: 2px 2px 4px -2px rgba(24, 39, 75, 0.12), 4px 4px 4px -2px rgba(24, 39, 75, 0.08);
        display: flex;
        justify-content: center;
        align-items: center;
        .nav {
            width: 685px;
            height: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-family: Noto Sans TC;
            font-size: 18px;
            font-weight: 400;
            color: var(--neutral-02);
            li {
                width: calc(100% / 6);
                height: 24px;
                display: flex;
                justify-content: center;
                &:not(:last-of-type) {
                    border-right: 1px solid var(--neutral-02);
                }
                button {
                    padding: 0;
                    width: 100%;
                    height: 100%;
                }
            }
        }
    }
    .card-content {
        background: var(--neutral-00);
        height: calc(100vh - 288px);
        overflow: auto;
        &::-webkit-scrollbar-track {
            margin-top: 0px;
            margin-bottom: 0px;
            background: #eeeeee;
            border-radius: 0px;
        }
        .info-wrapper {
            .info-header {
                width: 100%;
                display: flex;
                align-items: center;
                background: var(--brand-01);
                .block-select {
                    width: 240px;
                }
            }
            .info-title {
                background: var(--brand-01);
                color: var(--brand-05);
                font-family: Noto Sans TC;
                font-size: 22px;
                font-weight: 500;
                padding: 8px 20px;
                height: 56px;
                box-sizing: border-box;
                &.floor-title {
                    background: var(--neutral-00);
                    color: var(--neutral-04);
                    margin-right: 20px;
                    margin-left: 20px;
                    padding: 8px 0;
                    border-bottom: 1px solid var(--neutral-01);
                }
            }
            .info {
                height: 72px;
                display: grid;
                align-items: center;
                grid-template-columns: 160px 1fr;
                column-gap: 16px;
                margin-left: 20px;
                margin-right: 20px;

                font-family: Noto Sans TC;
                font-size: 18px;
                font-weight: 400;
                &:not(:last-of-type) {
                    border-bottom: 1px solid var(--neutral-01);
                }
                .info-key {
                    color: var(--neutral-02);
                }
                .info-value {
                    color: var(--neutral-05);
                }
            }
        }
    }
}
</style>