<template>
  <div class="wrapper-time-range" ref="dropdownMenu">
    <button
      class="time-range-dropdown select-none"
      id="dropdownMenuLink"
      @click.prevent="toggleDropdown"
    >
      <!--local頁面使用的時間選擇器顯示區間-->
      <span class="flex align-items-center" v-if="isLocalStatus">
        <img class="mr-10" :src="blackCalendar" alt="calendar" />
        <span>{{ localSelectedRangeTitle }}</span>
      </span>
      <span v-if="isLocalStatus">
        {{ localSelectedStartDate }} ~ {{ localSelectedEndDate }}
      </span>

      <!--一般通用時間選擇器顯示區間 -->
      <span class="flex align-items-center" v-if="!isLocalStatus">
        <img class="mr-10" :src="blackCalendar" alt="calendar" />
        <span>{{ rangeTitle }}</span>
      </span>
      <span v-if="!isLocalStatus">
        {{ selectedStartDate }} ~
        {{ selectedEndDate }}
      </span>
    </button>
    <!--時間下拉選項-->
    <ul
      class="dropdown-menu"
      aria-labelledby="dropdownMenuLink"
      v-show="showDropdownMenu"
    >
      <li class="change-date-li" v-for="choice in dateChoices" :key="choice">
        <button
          class="change-date-button"
          @click="selectDateRange(choice)"
          :data-gtm="choice !== '自訂' ? 'time-range-option' : ''"
        >
          {{ choice }}
        </button>
      </li>
    </ul>
    <CustomDatePicker
      :dateRange="{ start: selectedStartDate, end: selectedEndDate }"
      :hasDataStart="startDate"
      :hasDataEnd="endDate"
      :customDateModalId="customDateModalId"
      @customDatePicked="customDatePicked"
      @closeModal="showCustomDatePicker = false"
      v-if="showCustomDatePicker && !isLocalStatus"
    />
    <CustomDatePicker
      :dateRange="{ start: localSelectedStartDate, end: localSelectedEndDate }"
      :hasDataStart="startDate"
      :hasDataEnd="endDate"
      :customDateModalId="customDateModalId"
      @customDatePicked="customDatePicked"
      @closeModal="showCustomDatePicker = false"
      v-if="showCustomDatePicker && isLocalStatus"
    />
  </div>
</template>

<script lang="ts" setup>
// Vue 套件
// import { useRoute } from "vue-router";
import { ref, computed, onMounted } from "vue";
import moment from "moment";
import CustomDatePicker from "./CustomDatePicker.vue"; // 自訂區間元件

// import createModal from "../utility/createModal"; // 自訂日曆選擇器modal
// pinia
import { storeToRefs } from "pinia";
import { useDateRangeStore } from "../stores/useDateRangeStore";
// import { useLoadingStore } from "../stores/useLoadingStore"; // loading狀態管理
import { onClickOutside } from "@vueuse/core";
import DateFunction from "../utility/DateSelector.ts"; // local端需要的時間計算模組
import DateSelectorInitialize from "../utility/DateSelectInitialize.ts"; // 時間記憶初始化

//picture
import blackCalendar from "../assets/black-calendar.svg";

const emits = defineEmits(["changeTimeRange"]);
const props = defineProps({
  /* 自訂時間區間的彈窗id */
  customDateModalId: {
    /* 因為有些頁面會有一個以上的自訂彈窗，需要用此來判斷開啟哪個彈窗 */
    type: String,
    default: "#exampleModal",
  },
  // 時間狀態由元件狀態本身控制的
  //true：表示所選擇的時間區間不影響其他頁面
  isLocalStatus: {
    type: Boolean,
    default: false,
  },
});

const dateRangeStore = useDateRangeStore();
const { rangeTitle, startDate, endDate, selectedStartDate, selectedEndDate } =
  storeToRefs(dateRangeStore);

const dropdownMenu = ref(null);
const showDropdownMenu = ref(false);
const showCustomDatePicker = ref(false);
onClickOutside(dropdownMenu, () => {
  showDropdownMenu.value = false;
});

// const loading = useLoadingStore();

// 只在自己頁面使用的時間區間，不存到Pinia、不影響其他頁面
const localSelectedStartDate = ref("");
const localSelectedEndDate = ref("");
const localSelectedRangeTitle = ref("");

/**
 * 設定時間區間預設值
 * @description 因為【今天】的影像資料要等明天才出來，因為【最近1天】是顯示昨天的資料，最晚有資料的時間為昨天
 * @description 未來不排除需要call api，取得最早、最晚有資料的時間
 */
function setDefaultTimeRange() {
  //設定最早、最晚有資料的時間範圍
  startDate.value = moment(new Date("2024-08-01")).format("YYYY-MM-DD"); //最早有資料的時間
  endDate.value = moment(new Date()).subtract(1, "days").format("YYYY-MM-DD");

  //設定顯示的時間區間種類 ex:"最近30天"
  const selectedRangeTitle = DateSelectorInitialize(
    startDate.value,
    endDate.value
  );

  //設定預設的時間區間
  if (props.isLocalStatus) {
    changeLocalDateRange(selectedRangeTitle, "closeModal");
  } else {
    selectDateRange(selectedRangeTitle, "closeModal");
  }
}

/**
 * 時間選擇器下拉的選項
 * @description 可能不同頁面的時間選項有差異
 */
const dateChoices = computed(() => {
  return ["最近1天", "最近7天", "最近30天", "最近一年", "自訂", "全部"];
});

const customDateModalId = computed(() => {
  return props.customDateModalId;
});

/**
 * 變更input上顯示的時間區間
 * @param {Object} date 傳來的自訂日曆參數
 * @description 會接收自訂日曆emit上來的date參數
 * @description ex：data = { start: "2022-01-01", end: "2024-01-01" }
 * @description 所選擇的時間區間會存到local或Pinia。local是不影響其他時間選擇器的區間
 */
function customDatePicked(date: any) {
  if (props.isLocalStatus) {
    // 存入local端
    console.log("選取的時間選擇器(local)", date);
    localSelectedStartDate.value = date.start;
    localSelectedEndDate.value = date.end;
    emits(
      "changeTimeRange",
      localSelectedStartDate,
      localSelectedEndDate
    );
  } else {
    // 存入pinia
    console.log("選取的時間選擇器", date);
    dateRangeStore.setCustom(date.start, date.end);
    emits("changeTimeRange", selectedStartDate, selectedEndDate);
  }
}

// 按到自訂按鈕時觸發日曆彈窗
function showCalendarModal() {
  showDropdownMenu.value = false;
  showCustomDatePicker.value = true;
}

/**
 * 選擇時間區間的下拉選單
 * @param {String} title 下拉選單的選項
 * @param {String} option "closeModal"
 */
function selectDateRange(title: any, option?: any) {
  showDropdownMenu.value = false;
  const targetTitle = title || "最近30天";

  //如果是local的時間選擇器，則執行其他函式，不要修改到pinia
  if (props.isLocalStatus) {
    changeLocalDateRange(title, option);
    return;
  }

  // 將選擇時間存入pinia
  dateRangeStore.setRangeTitle(targetTitle);

  switch (targetTitle) {
    case "最近1天":
      dateRangeStore.setDay();
      emits("changeTimeRange", selectedStartDate, selectedEndDate);
      return;
    case "最近3天":
      dateRangeStore.set3Day();
      emits("changeTimeRange", selectedStartDate, selectedEndDate);
      return;
    case "最近7天":
      dateRangeStore.setWeek();
      emits("changeTimeRange", selectedStartDate, selectedEndDate);
      return;
    case "最近14天":
      dateRangeStore.setTwoWeeks();
      emits("changeTimeRange", selectedStartDate, selectedEndDate);
      return;
    case "最近30天":
      dateRangeStore.setMonth();
      emits("changeTimeRange", selectedStartDate, selectedEndDate);
      return;
    case "最近3個月":
      dateRangeStore.setSeason();
      emits("changeTimeRange", selectedStartDate, selectedEndDate);
      return;
    case "最近一年":
      dateRangeStore.setYear();
      emits("changeTimeRange", selectedStartDate, selectedEndDate);
      return;
    case "上個月":
      dateRangeStore.setLastMonth();
      emits("changeTimeRange", selectedStartDate, selectedEndDate);
      return;
    case "全部":
      dateRangeStore.setAllPeriod();
      emits("changeTimeRange", selectedStartDate, selectedEndDate);
      return;
    case "自訂":
      // 打開日曆選擇彈窗
      if (option !== "closeModal") {
        showCalendarModal();
      } else {
        emits("changeTimeRange", selectedStartDate, selectedEndDate);
      }
      break;
    default:
      return;
  }
}

/**
 * 點擊local的下拉選項選項
 * @param {String} title 選擇的時間區間名稱
 * @param {String} option
 */
//
function changeLocalDateRange(title: any, option: any) {
  const targetTitle = title || "最近30天";
  // 將選擇時間存入自己元件的狀態
  localSelectedRangeTitle.value = targetTitle;
  switch (targetTitle) {
    case "最近1天":
      localSelectedStartDate.value = DateFunction.getPassDaysStart(
        endDate.value,
        24
      );
      localSelectedEndDate.value = endDate.value;
      emits(
        "changeTimeRange",
        localSelectedStartDate.value,
        localSelectedEndDate.value
      );
      break;
    // case "最近3天":
    //   localSelectedStartDate.value = DateFunction.getPassDaysStart(
    //     endDate.value,
    //     24 * 3
    //   );
    //   localSelectedEndDate.value = endDate.value;
    //   emits(
    //     "changeTimeRange",
    //     localSelectedStartDate.value,
    //     localSelectedEndDate.value
    //   );
    //   break;
    case "最近7天":
      localSelectedStartDate.value = DateFunction.getPassDaysStart(
        endDate.value,
        24 * 7
      );
      localSelectedEndDate.value = endDate.value;
      emits(
        "changeTimeRange",
        localSelectedStartDate.value,
        localSelectedEndDate.value
      );
      break;
    // case "最近14天":
    //   localSelectedStartDate.value = DateFunction.getPassDaysStart(
    //     endDate.value,
    //     24 * 14
    //   );
    //   localSelectedEndDate.value = endDate.value;
    //   emits(
    //     "changeTimeRange",
    //     localSelectedStartDate.value,
    //     localSelectedEndDate.value
    //   );
    //   break;
    case "最近30天":
      localSelectedStartDate.value = DateFunction.getPassDaysStart(
        endDate.value,
        24 * 30
      );
      localSelectedEndDate.value = endDate.value;
      emits(
        "changeTimeRange",
        localSelectedStartDate.value,
        localSelectedEndDate.value
      );
      break;
    // case "最近3個月":
    //   localSelectedStartDate.value = DateFunction.getPassDaysStart(
    //     endDate.value,
    //     24 * 90
    //   );
    //   localSelectedEndDate.value = endDate.value;
    //   emits(
    //     "changeTimeRange",
    //     localSelectedStartDate.value,
    //     localSelectedEndDate.value
    //   );
    //   break;
    case "最近一年":
      localSelectedStartDate.value = DateFunction.getRecentYearStart(
        endDate.value
      );
      localSelectedEndDate.value = endDate.value;
      emits(
        "changeTimeRange",
        localSelectedStartDate.value,
        localSelectedEndDate.value
      );
      break;
    case "全部":
      localSelectedStartDate.value = startDate.value;
      localSelectedEndDate.value = endDate.value;
      emits(
        "changeTimeRange",
        localSelectedStartDate.value,
        localSelectedEndDate.value
      );
      break;
    // case "上個月":
    //   localSelectedStartDate.value = DateFunction.getLastMonthStart(
    //     endDate.value
    //   ).startDate;
    //   localSelectedEndDate.value = DateFunction.getLastMonthStart(
    //     endDate.value
    //   ).endDate;
    //   emits(
    //     "changeTimeRange",
    //     localSelectedStartDate.value,
    //     localSelectedEndDate.value
    //   );
    //   break;
    case "自訂":
      if (option !== "closeModal") {
        // 打開日曆選擇彈窗
        showCalendarModal();
      } else {
        // 顯示已經選擇的自訂時間區間
        localSelectedStartDate.value = selectedStartDate.value;
        localSelectedEndDate.value = selectedEndDate.value;
      }
      break;
    default:
      console.warn("未定義的時間種類", targetTitle);
      break;
  }
}

function toggleDropdown() {
  showDropdownMenu.value = !showDropdownMenu.value;
}

onMounted(() => {
  setDefaultTimeRange();
});
</script>

<style scoped lang="scss">
.wrapper-time-range {
  width: 300px;
  position: relative;
  font-family: Noto Sans TC;
  font-size: 14px;
}
.time-range-dropdown {
  font-size: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
  border: 1px solid #c4c4c4;
  border-radius: 8px;
  width: 100%;
  height: 40px;
  padding: 0.375rem 0.75rem;
  cursor: pointer;
  &::after {
    display: inline-block;
    content: "";
    border-top: 0.3em solid;
    border-right: 0.3em solid transparent;
    border-bottom: 0;
    border-left: 0.3em solid transparent;
    color: var(--brand-05);
  }
  &:active,
  &:focus {
    outline: 0;
    box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
  }
}
.dropdown-menu {
  width: 100%;
  box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
  z-index: 500;
  position: absolute;
  padding: 0.5rem 0;
  font-size: 1rem;
  color: #212529;
  text-align: left;
  list-style: none;
  background-color: #fff;
  background-clip: padding-box;
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 0.25rem 0.25rem 15px 15px;
}
.change-date-li:hover {
  background-color: #eaf3f4;
}
.change-date-button {
  background-color: transparent;
  border: none;
  padding: 5px;
  width: 100%;
  text-align: left;
  font-size: 16px;
  color: #575757;
}

.flex {
  display: flex;
}

.align-items-center {
  align-items: center;
}

.mr-10 {
  margin-right: 10px;
}
</style>
