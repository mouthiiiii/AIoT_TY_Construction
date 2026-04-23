<script lang="ts" setup>
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useEvaluateStore } from "../../stores/evaluateStore";
import type { FieldKey } from "../../type/evaluate";
import { Icon } from "@iconify/vue";
import { onClickOutside } from "@vueuse/core";
import Select from "../../components/Select.vue";
import Dialog from "../../components/Dialog.vue";

const router = useRouter();
const evaluateStore = useEvaluateStore();

const nameMap: Record<FieldKey, string> = {
  projectCode: "建案代號",
  siteLocation: "基地位置",
  usage: "用途",
  buildingStructure: "建築結構",
  excavationMethod: "開挖工法",
  retainingMeasures: "地下室擋土措施",
  buildingArea: "建築面積",
  siteArea: "基地面積",
  totalFloorArea: "總樓地板面積",
  belowFloorHeight: "地下樓層資料",
  aboveFloorHeight: "地上樓層資料",
  atticHeight: "頂樓樓層資料",
  unitCount: "戶數",
  parkingSpaces: "停車位",
};

const buildingDialogOpen = ref<boolean>(false);
const buildingName = ref<string>("");
const buildingActionStatus = ref<string>("");

const activePart = ref<string>("基本資料");

const activeBuildingBlockAction = ref<string>("");
const activeBuildingBlockIndex = ref<number>(NaN);

const openingTable = ref<string[]>([]);
const belowActionOpen = ref<boolean>(false);
const aboveActionOpen = ref<boolean>(false);
const atticActionOpen = ref<boolean>(false);

const buildingBlockRef = ref<HTMLDivElement | null>(null);
const newBelow = ref<{
  from_: number;
  to_: number;
  height: number;
}>({
  from_: NaN,
  to_: NaN,
  height: NaN,
});
const newAbove = ref<{
  from_: number;
  to_: number;
  height: number;
}>({
  from_: NaN,
  to_: NaN,
  height: NaN,
});
const newAttic = ref<{
  from_: number;
  to_: number;
  height: number;
}>({
  from_: NaN,
  to_: NaN,
  height: NaN,
});

const submitThresholdMet = computed(() =>
  progressList.value.every((item) => item.progress === item.steps)
);

const buildingBlockList = computed(() => {
  return evaluateStore.data.buildingBlocks.map((e) => {
    return e.name;
  });
});

function blockMinus(e: KeyboardEvent) {
  if (e.key === "-" || e.key === "Minus") {
    e.preventDefault();
  }
}

function sanitizeInput(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.value.includes("-")) {
    target.value = target.value.replace(/-/g, "");
  }
}

const progressList = computed(() => [
  {
    name: "基本資料",
    steps: 8,
    progress: evaluateStore.filledBase,
  },
  {
    name: "面積計算",
    steps: 3,
    progress: evaluateStore.filledArea,
  },
  {
    name: "樓層資料",
    steps: 4 * evaluateStore.data.buildingBlocks.length,
    progress: evaluateStore.filledFloor,
  },
  {
    name: "其他資訊",
    steps: 4,
    progress: evaluateStore.filledExtra,
  },
]);

const emitsCloseBuilding = () => {
  closeBuilding();
};

const emitsSelectValue = (event: string, from: string) => {
  switch (from) {
    case "usage":
      evaluateStore.setUsage(event);
      break;
    case "buildingStructure":
      evaluateStore.setBuildingStructure(event);
      break;
    case "excavationMethod":
      evaluateStore.setExcavationMethod(event);
      break;
    case "retainingMeasures":
      evaluateStore.setRetainingMeasures(event);
      break;
    default:
      break;
  }
};

const openBuilding = (status: string, index?: number) => {
  buildingActionStatus.value = status;
  activeBuildingBlockAction.value = "";
  activeBuildingBlockIndex.value = NaN;
  buildingDialogOpen.value = true;

  if (typeof index === "number") {
    activeBuildingBlockIndex.value = index;
  }
  console.log(activeBuildingBlockIndex.value);
};

const closeBuilding = () => {
  buildingDialogOpen.value = false;
};

const newBuilding = () => {
  if (buildingActionStatus.value === "delete") {
    evaluateStore.blockDelete(activeBuildingBlockIndex.value);
    closeBuilding();
    return;
  }
  if (isNaN(activeBuildingBlockIndex.value)) {
    evaluateStore.newBuildingBlock(buildingName.value);
  } else {
    evaluateStore.buildingBlockRename(
      activeBuildingBlockIndex.value,
      buildingName.value
    );
  }
  buildingName.value = "";
  closeBuilding();
};

const handleBuildingBlock = (index: number) => {
  evaluateStore.blockChange(index);
};

const handleBuildingBlockAction = (name: string) => {
  activeBuildingBlockAction.value =
    activeBuildingBlockAction.value === name ? "" : name;
};

const handleTableOpen = (name: string) => {
  if (openingTable.value.includes(name)) {
    openingTable.value.splice(openingTable.value.indexOf(name), 1);
  } else {
    openingTable.value.push(name);
  }
};

const handleFloorAmountChange = (position: string, event: Event) => {
  const target = event.target as HTMLInputElement;
  const value = Number(target.value); // 你可以依照實際需求轉型
  console.log(`位置: ${position}, 數值: ${value}`);
  switch (position) {
    case "below":
      evaluateStore.syncFloorHeight(
        evaluateStore.data.buildingBlocks[evaluateStore.activeBlock].data
          .belowFloorHeight,
        value
      );
      break;
    case "above":
      evaluateStore.syncFloorHeight(
        evaluateStore.data.buildingBlocks[evaluateStore.activeBlock].data
          .aboveFloorHeight,
        value
      );
      break;
    case "attic":
      evaluateStore.syncFloorHeight(
        evaluateStore.data.buildingBlocks[evaluateStore.activeBlock].data
          .atticHeight,
        value
      );
      break;
    default:
      break;
  }
};

const handleFloorHeightChange = (
  position: string,
  index: number,
  event: Event
) => {
  const target = event.target as HTMLInputElement;
  console.log(target.value);
  evaluateStore.floorChange(position, index, Number(target.value));
};

const floorFocus = (event: FocusEvent) => {
  const target = event.target as HTMLInputElement;
  evaluateStore.storageUpdate(Number(target.value));
  console.log(target.value);
  console.log(evaluateStore.storage);
};

const openAction = (position: string) => {
  switch (position) {
    case "below":
      belowActionOpen.value = true;
      break;
    case "above":
      aboveActionOpen.value = true;
      break;
    case "attic":
      atticActionOpen.value = true;
      break;
    default:
      break;
  }
};

const newFloor = (position: string) => {
  switch (position) {
    case "below":
      if (newBelow.value.from_ && newBelow.value.to_) {
        evaluateStore.floorInsert(position, newBelow.value);
        closeAction();
      } else {
        console.log("TODO 沒輸入完成 toast");
      }
      break;
    case "above":
      if (newBelow.value.from_ && newBelow.value.to_) {
        evaluateStore.floorInsert(position, newAbove.value);
        closeAction();
      } else {
        console.log("TODO 沒輸入完成 toast");
      }
      break;
    case "attic":
      if (newBelow.value.from_ && newBelow.value.to_) {
        evaluateStore.floorInsert(position, newAttic.value);
        closeAction();
      } else {
        console.log("TODO 沒輸入完成 toast");
      }
      break;
    default:
      break;
  }
};

const closeAction = () => {
  belowActionOpen.value = false;
  aboveActionOpen.value = false;
  atticActionOpen.value = false;
  newBelow.value = {
    from_: NaN,
    to_: NaN,
    height: NaN,
  };
  newAbove.value = {
    from_: NaN,
    to_: NaN,
    height: NaN,
  };
  newAttic.value = {
    from_: NaN,
    to_: NaN,
    height: NaN,
  };
};

const merge = (position: string, index: number) => {
  evaluateStore.floorMerge(position, index);
};

const handleUnitCount = () => {
  if (evaluateStore.data.unitCount === "無資料") {
    evaluateStore.data.unitCount = NaN;
  } else {
    evaluateStore.data.unitCount = "無資料";
  }
};

const submit = () => {
  router.push("/Evaluate/Output");
};

const clickPart = (part: string) => {
  console.log(part);
  activePart.value = part;
};

onMounted(() => {
  console.log(evaluateStore.filledBase);
  onClickOutside(buildingBlockRef, () => {
    activeBuildingBlockAction.value = "";
  });
});
</script>
<template>
  <div class="evaluate">
    <Dialog @close="emitsCloseBuilding" v-if="buildingDialogOpen">
      <template #content>
        <div class="building-dialog-content">
          <div class="title">
            {{
              buildingActionStatus === "new"
                ? "新增棟別資料"
                : buildingActionStatus === "rename"
                ? "重新命名"
                : buildingActionStatus === "delete"
                ? "刪除棟別資料"
                : ""
            }}
          </div>
          <div class="info mt-8">
            {{
              buildingActionStatus === "new"
                ? "輸入此棟的名稱，以區分不同建築資料。"
                : buildingActionStatus === "rename"
                ? "輸入新的棟別名稱，請勿與原本名稱相同。"
                : buildingActionStatus === "delete"
                ? "確認要刪除嗎？刪除後將無法復原。"
                : ""
            }}
          </div>
          <div class="info mt-24" v-if="buildingActionStatus !== 'delete'">
            棟別名稱 ({{ buildingName.length }}/4)
          </div>
          <input
            class="building-name mt-8"
            :style="{
              borderColor: buildingBlockList.includes(buildingName)
                ? 'var(--negative-02)'
                : '',
            }"
            type="text"
            v-model="buildingName"
            maxlength="4"
            v-if="buildingActionStatus !== 'delete'"
          />
          <div class="describe">
            {{ buildingBlockList.includes(buildingName) ? "名稱重複" : "" }}
          </div>
        </div>
      </template>
      <template #footer>
        <div class="building-dialog-footer">
          <button
            class="secondary-btn mr-16"
            type="button"
            @click="closeBuilding"
          >
            取消
          </button>
          <button
            class="primary-btn"
            type="button"
            @click="newBuilding"
            :disabled="
              (buildingName.length === 0 &&
                buildingActionStatus !== 'delete') ||
              buildingBlockList.includes(buildingName)
            "
          >
            確認
          </button>
        </div>
      </template>
    </Dialog>
    <div class="header">
      <div class="title">新建案資料輸入</div>
    </div>
    <div class="main">
      <div class="form-wrapper">
        <div class="form-card" v-if="activePart === '基本資料'">
          <div class="form-header">{{ activePart }}</div>
          <ul class="form-content">
            <li class="form-field span-2">
              <div class="field-name">{{ nameMap["projectCode"] }}</div>
              <div class="field-wrapper">
                <input
                  class="field"
                  type="text"
                  placeholder="請輸入建案代號"
                  v-model="evaluateStore.data.projectCode"
                />
              </div>
            </li>
            <li class="form-field span-2">
              <div class="field-name">{{ nameMap["siteLocation"] }}</div>
              <div class="field-wrapper site-location">
                <input
                  class="field"
                  type="text"
                  placeholder="縣市名稱"
                  v-model="evaluateStore.data.siteLocation.city"
                />
                <div>市</div>
                <input
                  class="field"
                  type="text"
                  placeholder="區名"
                  v-model="evaluateStore.data.siteLocation.district"
                />
                <div>區</div>
                <input
                  class="field"
                  type="text"
                  placeholder="ex.文山段439.458.464等21筆"
                  v-model="evaluateStore.data.siteLocation.address"
                />
              </div>
            </li>
            <li class="form-field">
              <div class="field-name">{{ nameMap["usage"] }}</div>
              <div class="field-wrapper">
                <Select
                  :option="[
                    '住商大樓',
                    '住宅',
                    '住宅大樓',
                    '住辦大樓',
                    '停車場',
                    '商業賣場',
                    '商辦大樓',
                    '廠辦',
                    '廠辦大樓',
                    '辦公大樓',
                    '集合住宅',
                  ]"
                  placeholder="請選取"
                  :activeValue="evaluateStore.data.usage"
                  @value="emitsSelectValue($event, 'usage')"
                />
              </div>
            </li>
            <li class="form-field">
              <div class="field-name">{{ nameMap["buildingStructure"] }}</div>
              <div class="field-wrapper">
                <Select
                  :option="['RC', 'SC', 'SRC']"
                  placeholder="請選取"
                  :activeValue="evaluateStore.data.buildingStructure"
                  @value="emitsSelectValue($event, 'buildingStructure')"
                />
              </div>
            </li>
            <li class="form-field">
              <div class="field-name">{{ nameMap["excavationMethod"] }}</div>
              <div class="field-wrapper">
                <Select
                  :option="['順打工法', '逆打工法']"
                  placeholder="請選取"
                  :activeValue="evaluateStore.data.excavationMethod"
                  @value="emitsSelectValue($event, 'excavationMethod')"
                />
              </div>
            </li>
            <li class="form-field">
              <div class="field-name">{{ nameMap["retainingMeasures"] }}</div>
              <div class="field-wrapper">
                <Select
                  :option="[
                    'H型鋼樁擋土工法',
                    '連續壁擋土工法',
                    '預壘樁擋土工法',
                    '鋼軌樁擋土工法',
                    '機械擋土柱工法',
                    '明挖工法',
                    '鋼板樁擋土工法',
                  ]"
                  placeholder="請選取"
                  :activeValue="evaluateStore.data.retainingMeasures"
                  @value="emitsSelectValue($event, 'retainingMeasures')"
                />
              </div>
            </li>
          </ul>
        </div>
        <div class="form-card" v-if="activePart === '面積計算'">
          <div class="form-header">{{ activePart }}</div>
          <ul class="form-content">
            <li class="form-field">
              <div class="field-name">{{ nameMap["buildingArea"] }}</div>
              <div class="field-wrapper">
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請輸入建築面積(平方公尺)"
                  v-model="evaluateStore.data.buildingArea"
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                />
              </div>
            </li>
            <li class="form-field">
              <div class="field-name">{{ nameMap["siteArea"] }}</div>
              <div class="field-wrapper">
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請輸入基地面積(平方公尺)"
                  v-model="evaluateStore.data.siteArea"
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                />
              </div>
            </li>
            <li class="form-field span-2">
              <div class="field-name">{{ nameMap["totalFloorArea"] }}</div>
              <div class="field-wrapper">
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請輸入總樓地板面積(平方公尺)"
                  v-model="evaluateStore.data.totalFloorArea"
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                />
              </div>
            </li>
          </ul>
        </div>
        <div class="form-card" v-if="activePart === '樓層資料'">
          <div class="form-header">
            <div>棟別資料</div>
            <button
              class="new-building-btn"
              type="button"
              @click="openBuilding('new')"
            >
              新增
              <Icon
                class="icon"
                icon="material-symbols:add-circle-outline-rounded"
                width="20"
                height="20"
              />
            </button>
          </div>
          <ul class="building-wrapper" ref="buildingBlockRef">
            <li
              class="building-items"
              v-for="(block, index) in evaluateStore.data.buildingBlocks"
              :style="{
                background:
                  index === evaluateStore.activeBlock ? 'var(--brand-05)' : '',
                color:
                  index === evaluateStore.activeBlock
                    ? 'var(--neutral-00)'
                    : '',
              }"
            >
              <button
                class="building-btn"
                type="button"
                @click="handleBuildingBlock(index)"
              >
                {{ block.name }}
              </button>
              <button
                class="block-action"
                type="button"
                @click="handleBuildingBlockAction(block.name)"
              >
                <Icon icon="akar-icons:more-horizontal" />
              </button>
              <ul
                class="action-list"
                v-if="activeBuildingBlockAction === block.name"
              >
                <li class="action-items">
                  <button type="button" @click="openBuilding('rename', index)">
                    重新命名
                  </button>
                </li>
                <li class="action-items" v-if="index !== 0">
                  <button type="button" @click="openBuilding('delete', index)">
                    刪除
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
        <div class="form-card" v-if="activePart === '樓層資料'">
          <div class="form-header">
            <div>{{ nameMap["belowFloorHeight"] }}</div>
            <button
              class="form-action"
              type="button"
              @click="handleTableOpen('below')"
            >
              {{ openingTable.includes("below") ? "收起" : "展開" }}
              <Icon
                class="icon"
                :style="{
                  rotate: openingTable.includes('below') ? '-180deg' : '0deg',
                }"
                icon="mingcute:down-line"
                width="24"
                height="24"
              />
            </button>
          </div>
          <ul class="form-content" v-if="openingTable.includes('below')">
            <li class="form-field span-2">
              <div class="field-name">樓層數</div>
              <div class="field-wrapper">
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請輸入樓層數量（若無樓層請填 0）"
                  v-model="
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.belowFloorHeight.amount
                  "
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                  @change="handleFloorAmountChange('below', $event)"
                />
              </div>
            </li>
            <li class="form-field span-2">
              <div class="field-name">筏基層高度(CM)</div>
              <div class="field-wrapper">
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請輸入筏基層高度"
                  v-model="
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.belowFloorHeight.foundation
                  "
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                />
              </div>
            </li>
            <li class="form-field span-2">
              <div class="field-header">
                <div class="field-name">
                  樓層高度(CM)
                  <span class="note"
                    >系統依照填入的樓層數，自動拆分為可編輯區段</span
                  >
                </div>
                <div class="field-action">
                  <button
                    class="add-btn"
                    type="button"
                    @click="openAction('below')"
                    :disabled="
                      !evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.belowFloorHeight.amount
                    "
                    v-if="!belowActionOpen"
                  >
                    <Icon
                      class="icon"
                      icon="material-symbols:add-circle-outline-rounded"
                      width="20"
                      height="20"
                    />
                    <div>新增分段</div>
                  </button>
                  <button
                    class="add-btn"
                    type="button"
                    @click="newFloor('below')"
                    v-else
                  >
                    <Icon
                      class="icon"
                      icon="material-symbols:add-circle-outline-rounded"
                      width="20"
                      height="20"
                    />
                    <div>完成新增</div>
                  </button>
                  <div class="action-dialog" v-if="belowActionOpen">
                    <div class="dialog-header">
                      <div class="dialog-title">新增分段</div>
                      <button type="button" @click="closeAction">
                        <Icon
                          icon="icon-park:close-small"
                          width="20"
                          height="20"
                        />
                      </button>
                    </div>
                    <div class="dialog-content">
                      <div class="field">
                        B<input
                          class="mr-4 ml-4"
                          type="number"
                          v-model="newBelow.from_"
                        />F
                      </div>
                      <div class="field">~</div>
                      <div class="field">
                        B<input
                          class="mr-4 ml-4"
                          type="number"
                          v-model="newBelow.to_"
                        />F
                      </div>
                      <div class="field">
                        <div class="field-name">高度</div>
                        <input
                          class="height"
                          type="number"
                          v-model="newBelow.height"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                class="field-wrapper floor-height"
                :class="{
                  floor_height_plural:
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.belowFloorHeight.floorHeight.length > 1,
                }"
                v-for="(floorHeight, index) in evaluateStore.data
                  .buildingBlocks[evaluateStore.activeBlock].data
                  .belowFloorHeight.floorHeight"
              >
                <div class="floor">
                  B{{ isNaN(floorHeight.from_) ? 0 : floorHeight.from_ }}F
                </div>
                <div>~</div>
                <div class="floor">
                  B
                  <input
                    class="field floor-input"
                    type="number"
                    min="0"
                    placeholder=""
                    v-model="floorHeight.to_"
                    @keydown="blockMinus"
                    @input="sanitizeInput"
                    @focus="floorFocus"
                    @change="
                      (event) => handleFloorHeightChange('below', index, event)
                    "
                    :disabled="
                      !evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.belowFloorHeight.amount
                    "
                  />
                  F
                </div>
                <div class="height">
                  <div>高度</div>
                  <input
                    class="field"
                    type="number"
                    min="0"
                    :placeholder="
                      evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.belowFloorHeight.amount === 0
                        ? '無樓層，無須填寫高度'
                        : !evaluateStore.data.buildingBlocks[
                            evaluateStore.activeBlock
                          ].data.belowFloorHeight.amount
                        ? '請先輸入樓層數量，即可設定樓層高度'
                        : `請輸入該區段&quot;單層&quot;樓高`
                    "
                    v-model="floorHeight.height"
                    @keydown="blockMinus"
                    @input="sanitizeInput"
                    :disabled="
                      !evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.belowFloorHeight.amount
                    "
                  />
                </div>
                <button
                  class="merge-btn"
                  type="button"
                  @click="merge('below', index)"
                  v-if="
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.belowFloorHeight.floorHeight.length > 1
                  "
                >
                  <Icon
                    class="icon"
                    icon="material-symbols:combine-columns-outline-rounded"
                    color="var(--brand-05)"
                    width="20"
                    height="20"
                  />
                  向下合併
                </button>
              </div>
            </li>
          </ul>
        </div>
        <div class="form-card" v-if="activePart === '樓層資料'">
          <div class="form-header">
            <div>{{ nameMap["aboveFloorHeight"] }}</div>
            <button
              class="form-action"
              type="button"
              @click="handleTableOpen('above')"
            >
              {{ openingTable.includes("above") ? "收起" : "展開" }}
              <Icon
                class="icon"
                :style="{
                  rotate: openingTable.includes('above') ? '-180deg' : '0deg',
                }"
                icon="mingcute:down-line"
                width="24"
                height="24"
              />
            </button>
          </div>
          <ul class="form-content" v-if="openingTable.includes('above')">
            <li class="form-field span-2">
              <div class="field-name">樓層數</div>
              <div class="field-wrapper">
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請輸入樓層數量（若無樓層請填 0）"
                  v-model="
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.aboveFloorHeight.amount
                  "
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                  @change="handleFloorAmountChange('above', $event)"
                />
              </div>
            </li>
            <li class="form-field span-2">
              <div class="field-header">
                <div class="field-name">
                  樓層高度(CM)
                  <span class="note"
                    >系統依照填入的樓層數，自動拆分為可編輯區段</span
                  >
                </div>
                <div class="field-action">
                  <button
                    class="add-btn"
                    type="button"
                    @click="openAction('above')"
                    :disabled="
                      !evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.aboveFloorHeight.amount
                    "
                    v-if="!aboveActionOpen"
                  >
                    <Icon
                      class="icon"
                      icon="material-symbols:add-circle-outline-rounded"
                      width="20"
                      height="20"
                    />
                    <div>新增分段</div>
                  </button>
                  <button
                    class="add-btn"
                    type="button"
                    @click="newFloor('above')"
                    v-else
                  >
                    <Icon
                      class="icon"
                      icon="material-symbols:add-circle-outline-rounded"
                      width="20"
                      height="20"
                    />
                    <div>完成新增</div>
                  </button>
                  <div class="action-dialog" v-if="aboveActionOpen">
                    <div class="dialog-header">
                      <div class="dialog-title">新增分段</div>
                      <button type="button" @click="closeAction">
                        <Icon
                          icon="icon-park:close-small"
                          width="20"
                          height="20"
                        />
                      </button>
                    </div>
                    <div class="dialog-content">
                      <div class="field">
                        <input
                          class="mr-4"
                          type="number"
                          v-model="newAbove.from_"
                        />F
                      </div>
                      <div class="field">~</div>
                      <div class="field">
                        <input
                          class="mr-4"
                          type="number"
                          v-model="newAbove.to_"
                        />F
                      </div>
                      <div class="field">
                        <div class="field-name">高度</div>
                        <input
                          class="height"
                          type="number"
                          v-model="newAbove.height"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                class="field-wrapper floor-height"
                :class="{
                  floor_height_plural:
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.aboveFloorHeight.floorHeight.length > 1,
                }"
                v-for="(floorHeight, index) in evaluateStore.data
                  .buildingBlocks[evaluateStore.activeBlock].data
                  .aboveFloorHeight.floorHeight"
              >
                <div class="floor">
                  {{ isNaN(floorHeight.from_) ? 0 : floorHeight.from_ }}F
                </div>
                <div>~</div>
                <div class="floor">
                  <input
                    class="field floor-input"
                    type="number"
                    min="0"
                    placeholder=""
                    @keydown="blockMinus"
                    @input="sanitizeInput"
                    @focus="floorFocus"
                    @change="
                      (event) => handleFloorHeightChange('above', index, event)
                    "
                    v-model="floorHeight.to_"
                    :disabled="
                      !evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.aboveFloorHeight.amount
                    "
                  />
                  F
                </div>
                <div class="height">
                  <div>高度</div>
                  <input
                    class="field"
                    type="number"
                    min="0"
                    :placeholder="
                      evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.aboveFloorHeight.amount === 0
                        ? '無樓層，無須填寫高度'
                        : !evaluateStore.data.buildingBlocks[
                            evaluateStore.activeBlock
                          ].data.aboveFloorHeight.amount
                        ? '請先輸入樓層數量，即可設定樓層高度'
                        : `請輸入該區段&quot;單層&quot;樓高`
                    "
                    v-model="floorHeight.height"
                    @keydown="blockMinus"
                    @input="sanitizeInput"
                    :disabled="
                      !evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.aboveFloorHeight.amount
                    "
                  />
                </div>
                <button
                  class="merge-btn"
                  type="button"
                  @click="merge('above', index)"
                  v-if="
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.aboveFloorHeight.floorHeight.length > 1
                  "
                >
                  <Icon
                    class="icon"
                    icon="material-symbols:combine-columns-outline-rounded"
                    color="var(--brand-05)"
                    width="20"
                    height="20"
                  />
                  向下合併
                </button>
              </div>
            </li>
          </ul>
        </div>
        <div class="form-card" v-if="activePart === '樓層資料'">
          <div class="form-header">
            <div>{{ nameMap["atticHeight"] }}</div>
            <button
              class="form-action"
              type="button"
              @click="handleTableOpen('attic')"
            >
              {{ openingTable.includes("attic") ? "收起" : "展開" }}
              <Icon
                class="icon"
                :style="{
                  rotate: openingTable.includes('attic') ? '-180deg' : '0deg',
                }"
                icon="mingcute:down-line"
                width="24"
                height="24"
              />
            </button>
          </div>
          <ul class="form-content" v-if="openingTable.includes('attic')">
            <li class="form-field span-2">
              <div class="field-name">樓層數</div>
              <div class="field-wrapper">
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請輸入樓層數量（若無樓層請填 0）"
                  v-model="
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.atticHeight.amount
                  "
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                  @change="handleFloorAmountChange('attic', $event)"
                />
              </div>
            </li>
            <li class="form-field span-2">
              <div class="field-header">
                <div class="field-name">
                  樓層高度(CM)
                  <span class="note"
                    >系統依照填入的樓層數，自動拆分為可編輯區段</span
                  >
                </div>
                <div class="field-action">
                  <button
                    class="add-btn"
                    type="button"
                    @click="openAction('attic')"
                    :disabled="
                      !evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.atticHeight.amount
                    "
                    v-if="!atticActionOpen"
                  >
                    <Icon
                      class="icon"
                      icon="material-symbols:add-circle-outline-rounded"
                      width="20"
                      height="20"
                    />
                    <div>新增分段</div>
                  </button>
                  <button
                    class="add-btn"
                    type="button"
                    @click="newFloor('attic')"
                    v-else
                  >
                    <Icon
                      class="icon"
                      icon="material-symbols:add-circle-outline-rounded"
                      width="20"
                      height="20"
                    />
                    <div>完成新增</div>
                  </button>
                  <div class="action-dialog" v-if="atticActionOpen">
                    <div class="dialog-header">
                      <div class="dialog-title">新增分段</div>
                      <button type="button" @click="closeAction">
                        <Icon
                          icon="icon-park:close-small"
                          width="20"
                          height="20"
                        />
                      </button>
                    </div>
                    <div class="dialog-content">
                      <div class="field">
                        R<input
                          class="mr-4 ml-4"
                          type="number"
                          v-model="newAttic.from_"
                        />F
                      </div>
                      <div class="field">~</div>
                      <div class="field">
                        R<input
                          class="mr-4 ml-4"
                          type="number"
                          v-model="newAttic.to_"
                        />F
                      </div>
                      <div class="field">
                        <div class="field-name">高度</div>
                        <input
                          class="height"
                          type="number"
                          v-model="newAttic.height"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                class="field-wrapper floor-height"
                :class="{
                  floor_height_plural:
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.atticHeight.floorHeight.length > 1,
                }"
                v-for="(floorHeight, index) in evaluateStore.data
                  .buildingBlocks[evaluateStore.activeBlock].data.atticHeight
                  .floorHeight"
              >
                <div class="floor">
                  R{{ isNaN(floorHeight.from_) ? 0 : floorHeight.from_ }}F
                </div>
                <div>~</div>
                <div class="floor">
                  R
                  <input
                    class="field floor-input"
                    type="number"
                    min="0"
                    placeholder=""
                    @keydown="blockMinus"
                    @input="sanitizeInput"
                    @focus="floorFocus"
                    @change="
                      (event) => handleFloorHeightChange('attic', index, event)
                    "
                    v-model="floorHeight.to_"
                    :disabled="
                      !evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.atticHeight.amount
                    "
                  />
                  F
                </div>
                <div class="height">
                  <div>高度</div>
                  <input
                    class="field"
                    type="number"
                    min="0"
                    :placeholder="
                      evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.atticHeight.amount === 0
                        ? '無樓層，無須填寫高度'
                        : !evaluateStore.data.buildingBlocks[
                            evaluateStore.activeBlock
                          ].data.atticHeight.amount
                        ? '請先輸入樓層數量，即可設定樓層高度'
                        : `請輸入該區段&quot;單層&quot;樓高`
                    "
                    v-model="floorHeight.height"
                    @keydown="blockMinus"
                    @input="sanitizeInput"
                    :disabled="
                      !evaluateStore.data.buildingBlocks[
                        evaluateStore.activeBlock
                      ].data.atticHeight.amount
                    "
                  />
                </div>
                <button
                  class="merge-btn"
                  type="button"
                  @click="merge('attic', index)"
                  v-if="
                    evaluateStore.data.buildingBlocks[evaluateStore.activeBlock]
                      .data.atticHeight.floorHeight.length > 1
                  "
                >
                  <Icon
                    class="icon"
                    icon="material-symbols:combine-columns-outline-rounded"
                    color="var(--brand-05)"
                    width="20"
                    height="20"
                  />
                  向下合併
                </button>
              </div>
            </li>
          </ul>
        </div>
        <div class="form-card" v-if="activePart === '其他資訊'">
          <div class="form-header">{{ activePart }}</div>
          <ul class="form-content">
            <li class="form-field span-2">
              <div class="field-name">{{ nameMap["unitCount"] }}</div>
              <div class="field-wrapper unit-count">
                <div class="is-nodata">
                  <button
                    type="button"
                    @click="handleUnitCount"
                    :style="{
                      background:
                        evaluateStore.data.unitCount === '無資料'
                          ? 'var(--brand-05)'
                          : 'var(--neutral-00)',
                    }"
                  >
                    <Icon
                      icon="mdi:tick"
                      width="18"
                      height="18"
                      color="var(--neutral-00)"
                    />
                  </button>
                  <div>無資料</div>
                </div>
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請填入戶數資料，若無請勾選無資料"
                  v-model="evaluateStore.data.unitCount"
                  :disabled="evaluateStore.data.unitCount === '無資料'"
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                />
                <div>戶</div>
              </div>
            </li>
            <li class="form-field span-2">
              <div class="field-name">{{ nameMap["parkingSpaces"] }}</div>
              <div class="field-wrapper parking-spaces">
                <div>汽車</div>
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請填入汽車停車位數量"
                  v-model="evaluateStore.data.parkingSpaces.car"
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                />
                <div>輛</div>
                <div>機車</div>
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請填入機車停車位數量"
                  v-model="evaluateStore.data.parkingSpaces.motor"
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                />
                <div>輛</div>
                <div>腳踏車</div>
                <input
                  class="field"
                  type="number"
                  min="0"
                  placeholder="請填入腳踏車停車位數量"
                  v-model="evaluateStore.data.parkingSpaces.bike"
                  @keydown="blockMinus"
                  @input="sanitizeInput"
                />
                <div>輛</div>
              </div>
            </li>
          </ul>
        </div>
      </div>
      <div class="progress-wrapper">
        <ul class="progress-list">
          <li class="progress-header">填寫進度</li>
          <li v-for="progress in progressList">
            <button
              class="progress-item"
              type="button"
              @click="clickPart(progress.name)"
              :style="{
                background:
                  activePart === progress.name ? 'var(--brand-01)' : '',
              }"
            >
              <Icon
                class="icon"
                :icon="
                  progress.progress === progress.steps
                    ? 'icon-park-solid:check-one'
                    : 'icon-park-outline:check-one'
                "
                :color="
                  progress.progress === progress.steps
                    ? 'var(--success-01)'
                    : 'var(--neutral-02)'
                "
              />
              <div class="progress-name">{{ progress.name }}</div>
              <div class="progress-progress">
                進度({{ progress.progress }}/{{ progress.steps }})
              </div>
            </button>
          </li>
        </ul>
        <button
          class="submit-btn"
          type="button"
          :disabled="!submitThresholdMet"
          @click="submit"
        >
          送出資料
        </button>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.evaluate {
  width: 100%;
  height: 100%;
  padding: 48px;
  box-sizing: border-box;
  overflow: auto;
  .building-dialog-content {
    padding-right: 20px;
    padding-left: 20px;
    font-family: Noto Sans TC;
    .title {
      font-size: 22px;
      font-weight: 500;
      color: var(--brand-05);
    }
    .info {
      font-size: 18px;
      font-weight: 400;
      color: var(--neutral-05);
    }
    .building-name {
      width: 100%;
      height: 40px;
      box-sizing: border-box;
      padding-left: 16px;
      padding-right: 16px;
      border-radius: var(--radius-input);
      border: 1px solid var(--neutral-02);
      font-family: Noto Sans TC;
      font-size: 18px;
      font-weight: 400;
    }
    .describe {
      position: absolute;
      color: var(--negative-02);
      font-size: 12px;
    }
    .mt-8 {
      margin-top: 8px;
    }
    .mt-24 {
      margin-top: 24px;
    }
  }
  .building-dialog-footer {
    display: flex;
    justify-content: end;
    padding-right: 20px;
    padding-left: 20px;
    .secondary-btn {
      height: 40px;
      padding-left: 30px;
      padding-right: 30px;
      background: #bae5ff;
      color: var(--brand-05);
      font-family: Noto Sans TC;
      font-size: 18px;
      font-weight: 400;
      border-radius: 5px;
    }
    .primary-btn {
      height: 40px;
      padding-left: 30px;
      padding-right: 30px;
      background: var(--brand-05);
      color: var(--neutral-00);
      font-family: Noto Sans TC;
      font-size: 18px;
      font-weight: 400;
      border-radius: 5px;
      &:disabled {
        background: var(--neutral-02);
      }
    }
    .mr-16 {
      margin-right: 16px;
    }
  }
  .header {
    margin-bottom: 24px;
    .title {
      font-family: Noto Sans TC;
      font-size: 22px;
      font-weight: 500;
      color: var(--neutral-04);
    }
  }
  .main {
    display: grid;
    grid-template-columns: calc(100% - 280px) 280px;
    column-gap: 24px;
    .form-wrapper {
      .form-card {
        border-radius: var(--radius-card);
        padding: 20px;
        background: var(--neutral-00);
        &:not(:first-of-type) {
          margin-top: 24px;
        }

        .form-header {
          font-family: Noto Sans TC;
          font-weight: 500;
          font-size: 20px;
          color: var(--brand-05);
          display: flex;
          justify-content: space-between;
          .form-action {
            display: flex;
            align-items: center;
            font-weight: 400;
            font-size: 18px;
            .icon {
              margin-left: 4px;
              transition: rotate 0.3s;
            }
          }
          .new-building-btn {
            display: flex;
            align-items: center;
            font-family: Noto Sans TC;
            font-size: 18px;
            font-weight: 400;
            color: var(--brand-05);
            .icon {
              margin-left: 4px;
            }
          }
        }
        .form-content {
          margin-top: 24px;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          column-gap: 24px;
          row-gap: 32px;
          .form-field {
            .field-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              .field-name {
                font-family: Noto Sans TC;
                font-weight: 400;
                font-size: 18px;
                color: var(--neutral-05);
                .note {
                  margin-left: 16px;
                  font-family: Noto Sans TC;
                  font-weight: 400;
                  font-size: 14px;
                  color: var(--neutral-04);
                }
              }
              .field-action {
                display: flex;
                justify-content: end;
                position: relative;
                .add-btn {
                  display: flex;
                  align-items: center;
                  height: 40px;
                  padding-right: 15px;
                  padding-left: 15px;
                  border-radius: 5px;
                  font-family: Noto Sans TC;
                  font-size: 14px;
                  font-weight: 400;
                  background: var(--brand-03);
                  color: var(--brand-05);
                  .icon {
                    margin-right: 10px;
                  }
                  &:disabled {
                    background: var(--neutral-02);
                    color: var(--neutral-00);
                    cursor: auto;
                  }
                }
                .action-dialog {
                  position: absolute;
                  z-index: 50;
                  top: 40px;
                  padding: 8px 16px;
                  background: var(--neutral-00);
                  box-shadow: 0px 6px 12px -6px rgba(24, 39, 75, 0.12),
                    0px 8px 24px -4px rgba(24, 39, 75, 0.08);
                  border-radius: var(--radius-input);
                  .dialog-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-family: Noto Sans TC;
                    font-size: 14px;
                    font-weight: 400;
                    color: var(--neutral-05);
                    margin-bottom: 4px;
                    button {
                      padding: 0;
                      display: flex;
                    }
                  }
                  .dialog-content {
                    display: grid;
                    grid-template-columns: auto auto auto auto;
                    column-gap: 16px;
                    font-family: Noto Sans TC;
                    font-size: 18px;
                    font-weight: 400;
                    color: var(--neutral-05);
                    .field {
                      display: flex;
                      align-items: center;
                      .field-name {
                        display: flex;
                        white-space: nowrap;
                      }
                      input {
                        border: 1px solid var(--neutral-02);
                        border-radius: var(--radius-input);
                        height: 40px;
                        width: 100px;
                        box-sizing: border-box;
                        padding-left: 16px;
                        padding-right: 16px;
                        font-family: Noto Sans TC;
                        font-size: 18px;
                        font-weight: 400;
                        color: var(--neutral-05);
                        &.mr-4 {
                          margin-right: 4px;
                        }
                        &.ml-4 {
                          margin-left: 4px;
                        }
                        &.height {
                          margin-left: 8px;
                        }
                      }
                    }
                  }
                }
              }
            }
            .field-wrapper {
              margin-top: 8px;
              font-family: Noto Sans TC;
              font-size: 18px;
              font-weight: 400;
              color: var(--neutral-05);
              .field {
                width: 100%;
                height: 40px;
                border: 1px solid var(--neutral-02);
                padding: 10px 16px;
                box-sizing: border-box;
                border-radius: var(--radius-input);
                font-family: Noto Sans TC;
                font-weight: 400;
                font-size: 18px;
                color: var(--neutral-05);
                &::placeholder {
                  color: var(--neutral-02);
                }
                &:disabled {
                  background: var(--neutral-01);
                  border: none;
                }
              }
              &.floor-height {
                display: grid;
                align-items: center;
                grid-template-columns: 45px 10px auto 1fr;
                column-gap: 16px;
                .floor {
                  display: flex;
                  align-items: center;
                  .floor-input {
                    width: 100px;
                    margin-right: 4px;
                    margin-left: 4px;
                    &:disabled {
                      background: var(--neutral-01);
                      border: none;
                    }
                  }
                }
                .height {
                  display: grid;
                  align-items: center;
                  grid-template-columns: 36px 1fr;
                  column-gap: 8px;
                }
                .merge-btn {
                  display: flex;
                  align-items: center;
                  width: 96px;
                  padding: 0;
                  color: var(--brand-05);
                  .icon {
                    display: flex;
                    align-items: center;
                    margin-right: 4px;
                    margin-top: 4px;
                    rotate: 90deg;
                  }
                }
              }
              &.floor-height:last-of-type {
                .merge-btn {
                  opacity: 0;
                  cursor: auto;
                }
              }
              &.floor_height_plural {
                grid-template-columns: 45px 10px auto 1fr auto;
              }
              &.site-location {
                display: grid;
                align-items: center;
                grid-template-columns: 110px 18px 110px 18px 1fr;
                column-gap: 16px;
              }
              &.unit-count {
                display: grid;
                align-items: center;
                grid-template-columns: 82px 1fr 18px;
                column-gap: 24px;
                .is-nodata {
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  button {
                    width: 20px;
                    height: 20px;
                    border: 1px solid var(--neutral-02);
                    border-radius: 4px;
                    padding: 0;
                    display: flex;
                  }
                }
              }
              &.parking-spaces {
                display: grid;
                grid-template-columns: 54px 1fr 18px;
                column-gap: 16px;
                row-gap: 16px;
                align-items: center;
              }
            }
            &.span-2 {
              grid-column: span 2;
            }
          }
        }
        .building-wrapper {
          display: flex;
          margin-top: 24px;
          padding-bottom: 5px;
          margin-bottom: -5px;
          .building-items {
            position: relative;
            display: flex;
            align-items: center;
            min-width: 130px;
            height: 40px;

            background: var(--brand-03);
            color: var(--brand-05);
            border-radius: var(--radius-btn);
            font-family: Noto Sans TC;
            font-size: 18px;
            font-weight: 400;
            &:not(:last-of-type) {
              margin-right: 24px;
            }
            .building-btn {
              width: 100%;
              height: 100%;
              padding-left: 30px;
              padding-right: 30px;
            }
            .block-action {
              position: absolute;
              right: 0;
              padding-right: 10px;
              padding-left: 10px;
              opacity: 0;
            }
            &:hover {
              .block-action {
                opacity: 1;
              }
            }
            .action-list {
              position: absolute;
              top: 30px;
              right: 10px;
              background: var(--neutral-00);
              box-shadow: 0px 0px 5px 3px rgba(0, 0, 0, 0.05);
              border-radius: var(--radius-card);
              overflow: hidden;
              .action-items {
                padding: 8px 16px;
                color: var(--neutral-05);
                button {
                  width: 100%;
                  height: 100%;
                }
                &:not(:last-of-type) {
                  border-bottom: 1px solid var(--neutral-01);
                }
                &:hover {
                  background: var(--brand-01);
                }
              }
            }
          }
        }
      }
    }
    .progress-wrapper {
      position: fixed;
      right: 48px;
      .progress-list {
        width: 100%;
        border-radius: var(--radius-card);
        padding: 20px;
        background: var(--neutral-00);
        box-sizing: border-box;
        display: grid;
        grid-template-columns: 1fr;
        row-gap: 24px;
        .progress-header {
          font-family: Noto Sans TC;
          font-weight: 500;
          font-size: 20px;
          color: var(--brand-05);
        }
        li {
          .progress-item {
            display: flex;
            align-items: center;
            padding: 8px 16px;
            width: 100%;
            border-radius: var(--radius-btn);
            &:hover {
              background: var(--brand-01);
            }
            .icon {
              margin-right: 20px;
            }
            .progress-name {
              font-family: Noto Sans TC;
              font-weight: 400;
              font-size: 18px;
              color: var(--neutral-05);
              margin-right: 20px;
            }
            .progress-progress {
              font-family: Noto Sans TC;
              font-weight: 400;
              font-size: 14px;
              color: var(--neutral-04);
            }
          }
        }
      }
      .submit-btn {
        margin-top: 24px;
        width: 100%;
        padding: 8px 30px;
        border-radius: var(--radius-btn);
        background: var(--brand-05);
        font-family: Noto Sans TC;
        font-weight: 400;
        font-size: 18px;
        color: var(--neutral-00);
        &:hover {
          background: var(--brand-04);
        }
        &:disabled {
          background: var(--neutral-02);
        }
      }
    }
  }
}
</style>
