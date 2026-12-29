<template>
  <!-- Modal -->
  <div class="modal-bg">
    <transition name="slide-fade">
      <ul class="modal-contents" ref="customDataPickerModal">
        <li class="header">
          <button type="button" @click="closeModal">
            <Icon icon="oui:cross" width="24" height="24" />
          </button>
        </li>
        <li class="body">
          <VDatePicker
            v-model.range="customerDate"
            expanded
            range
            :from-page="{ month: endMonth, year: endYear }"
            :min-date="hasDataStart"
            :max-date="hasDataEnd"
            @dayclick="onDayClick"
          />
          <VDatePicker
            v-model.range="customerDate"
            range
            :from-page="{ month: endMonth, year: endYear }"
            :min-date="hasDataStart"
            :max-date="hasDataEnd"
            :popover="{ visibility: 'click' }"
            @dayclick="onDayClick"
          >
            <template v-slot="{ inputValue={}, inputEvents={} }">
              <div class="date-picker-input-wrapper">
                <input
                  :value="inputValue.start"
                  v-on="inputEvents.start"
                  class="date-picker-input"
                />
                <span class="line"></span>
                <input
                  :value="inputValue.end"
                  v-on="inputEvents.end"
                  class="date-picker-input"
                />
              </div>
            </template>
          </VDatePicker>
          <div class="date-picker-footer">
            <button class="secondary-btn mr-16" type="button" @click="closeModal">取消</button>
            <button
              class="primary-btn"
              @click="confirmDateRange"
              data-gtm="time-range-option"
              type="button"
            >
              確認
            </button>
          </div>
        </li>
      </ul>
    </transition>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, watch, computed } from "vue";
import moment from "moment";
import { onClickOutside } from "@vueuse/core";
import { useDateRangeStore } from "../stores/useDateRangeStore";
import { storeToRefs } from "pinia";
import { Icon } from "@iconify/vue";

const emits = defineEmits(["customDatePicked", "closeModal"]);
const props = withDefaults(defineProps<{
  dateRange: { start: string; end: string }
  hasDataStart?: string
  hasDataEnd?: string
  customDateModalId?: string
}>(), {
  hasDataStart: "2023-06-30",
  hasDataEnd: moment(new Date()).format("YYYY-MM-DD"),
  customDateModalId: "customDatePickerTestModal"
})

const dateRangeStore = useDateRangeStore();
const { selectedStartDate, selectedEndDate } = storeToRefs(dateRangeStore);

const hasDataStart = computed(() => {
  return new Date(props.hasDataStart);
});
const hasDataEnd = computed(() => {
  return new Date();
});

//預設選擇的時間區間
const customerDate = ref({
  start: moment(new Date()).format("YYYY-MM-DD"),
  end: moment(new Date()).format("YYYY-MM-DD"),
});
const customDate = ref<any>({});
const endYear = ref(moment(new Date("2022-02-01")).year());
const endMonth = ref(0);
const customDataPickerModal = ref(null);
onClickOutside(customDataPickerModal, () => {
  closeModal();
});

function closeModal() {
  emits("closeModal");
}

watch(
  () => props.dateRange,
  (val) => {
    console.log(val);
    endYear.value = moment(val?.end).year();
    endMonth.value = moment(val?.end).month() + 1;
    customDate.value = val;
  },
  { deep: true }
);

//變更選擇的自訂時間區間 
watch(
  [selectedStartDate, selectedEndDate],
  (timeRange) => {
    customerDate.value = {
      start: timeRange[0],
      end: timeRange[1],
    };
  },
  { immediate: true }
);

onMounted(() => {
  endYear.value = moment(props.dateRange?.end).year();
  endMonth.value = moment(props.dateRange?.end).month() + 1;
  customDate.value = props.dateRange;
});

/**
 * click行事曆上的日期
 * @param {Obeject} day 套件的日期資訊
 */
const onDayClick = (day:any) => {
  // console.log("選擇了時間", day);
  endYear.value = day.year;
  endMonth.value = day.month;
};

/**
 * 送出選擇的時間，更新Pinia
 */
const confirmDateRange = () => {
  const start = moment(customerDate.value?.start).format("YYYY-MM-DD");
  const end = moment(customerDate.value?.end).format("YYYY-MM-DD");
  const obj = {
    start,
    end,
  };
  emits("customDatePicked", obj);
  emits("closeModal");
};
</script>

<style scoped lang="scss">
.confirm-btn {
  padding: 6px 12px;
  margin-top: 12px;
}
.header {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: end;
  padding: 0 12px;
  border-bottom: 1px solid #cbd5e1;
}
.body {
  position: relative;
  flex: 1 1 auto;
  padding: 16px;
}
.modal-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
  overflow-y: auto;
  overflow-x: hidden;
}
.modal-contents {
  width: 500px;
  background-color: white;
  opacity: 1;
  display: flex;
  flex-direction: column;
  border-radius: 10px;
  overflow: hidden;

  font-family: "Noto Sans TC", sans-serif;
  font-size: 18px;
  color: #575757;
}

.date-text-input .vc-popover-content-wrapper {
  display: none;
}
.date-picker-input-wrapper {
  display: grid;
  align-items: center;
  grid-template-columns: 1fr 10px 1fr;
  column-gap: 10px;
  margin-top: 10px;
  .date-picker-input {
    width: 100%;
    height: 40px;
    border: 1px solid #c4c4c4;
    border-radius: 10px;
    font-family: Noto Sans TC;
    font-size: 14px;
    font-weight: 400;
    color: var(--neutral-05);
    text-align: center;
    padding: 0;
  }
  .line {
    width: 100%;
    height: 2px;
    background: #A5A9B1;

  }
}
.date-picker-footer {
  display: flex;
  justify-content: end;
  align-items: center;
  margin-top: 24px;
  .primary-btn {
    height: 40px;
    padding-left: 30px;
    padding-right: 30px;
    border-radius: 5px;
    background: var(--brand-05);
    color: #FFFFFF;
  }
  .secondary-btn {
    height: 40px;
    padding-left: 30px;
    padding-right: 30px;
    border-radius: 5px;
    background: #BAE5FF;
    color: var(--brand-05);
  }
  .mr-16 {
    margin-right: 16px;
  }
}
/* 進場動畫 */
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
  transition-delay: 0.1s;
}

.slide-fade-leave-active {
  transition: all 0.3s linear;
  transition-delay: 0.1s;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-30px);
  opacity: 0;
}

.flex {
  display: flex;
}
.items-center {
  align-items: center;
}
.justify-center {
  justify-content: center;
}
.mt-2 {
  margin-top: 0.5rem;
}
.ps-2 {
  padding-inline-start: 0.5rem
}
</style>
