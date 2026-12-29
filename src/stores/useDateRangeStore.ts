import { defineStore } from "pinia";
import moment from "moment/moment";

export const useDateRangeStore = defineStore('dateRangeStore', {
  state: (): {
    startDate: string,
    endDate: string,
    selectedStartDate: string,
    selectedEndDate: string,
    minimumSelectableDate: string | null,
    rangeTitle: string
  } => ({
    startDate: "", // 第一筆資料時間
    endDate: "", // 最後一筆資料時間
    selectedStartDate: "", // 選擇起始時間
    selectedEndDate: "", // 選擇結束時間
    minimumSelectableDate: "",
    rangeTitle: "", // UI顯示的選擇時間種類
  }),
  actions: {
    setDateRange(start:string, end:string) {
      console.log("pinia儲存的時間區間", start, end);
      this.startDate = start;
      this.endDate = end;
    },
    setRangeTitle(title:string) {
      this.rangeTitle = title;
    },
    setMinimumSelectableDate(createdTime:any) {
      // -90 days
      if (createdTime === "") return (this.minimumSelectableDate = null);

      const date = moment(createdTime)
        .subtract(89, "days")
        .format("YYYY-MM-DD");
      this.minimumSelectableDate = date;
    },
    setDay() {
      // -1 day
      const end = moment(new Date(this.endDate))
      .add(1, "day")
      .format("YYYY-MM-DD")
      this.selectedStartDate = this.endDate;
      this.selectedEndDate = end;
    },
    set3Day() {
      // -3day
      const start = moment(this.endDate)
        .subtract(3, "days")
        .format("YYYY-MM-DD");
      const end = moment(new Date(this.endDate))
      .add(1, "day")
      .format("YYYY-MM-DD")
      this.selectedStartDate = start;
      this.selectedEndDate = end;
    },
    setWeek() {
      // -7 days
      const start = moment(this.endDate)
        .subtract(6, "days")
        .format("YYYY-MM-DD");
      const end = moment(new Date(this.endDate))
        .add(1, "day")
        .format("YYYY-MM-DD")
      this.selectedStartDate = start;
      this.selectedEndDate = end;
    },
    setTwoWeeks() {
      // -14 days
      const start = moment(this.endDate)
        .subtract(12, "days")
        .format("YYYY-MM-DD");
      const end = moment(new Date(this.endDate))
        .add(1, "day")
        .format("YYYY-MM-DD")
      this.selectedStartDate = start;
      this.selectedEndDate = end;
    },
    setMonth() {
      // -30 days
      const start = moment(this.endDate)
        .subtract(29, "days")
        .format("YYYY-MM-DD");
      const end = moment(new Date(this.endDate))
        .add(1, "day")
        .format("YYYY-MM-DD")
      this.selectedStartDate = start;
      this.selectedEndDate = end;
    },
    setLastMonth() {
      const startDate = moment(new Date(this.endDate))
        .subtract(1, "months")
        .startOf("months")
        .format("YYYY-MM-DD");
      const endDate = moment(new Date(this.endDate))
        .subtract(1, "months")
        .endOf("months")
        .add(1, "day")
        .format("YYYY-MM-DD");
      this.selectedStartDate = startDate;
      this.selectedEndDate = endDate;
      return { startDate, endDate };
    },
    setSeason() {
      // -90 days
      const start = moment(this.endDate)
        .subtract(89, "days")
        .format("YYYY-MM-DD");
      const end = moment(new Date(this.endDate))
        .add(1, "day")
        .format("YYYY-MM-DD")
      this.selectedStartDate = start;
      this.selectedEndDate = end;
    },
    setYear() {
      // -90 days
      const start = moment(this.endDate)
        .subtract(1, "years")
        .add(1, "days")
        .format("YYYY-MM-DD");
      const end = moment(new Date(this.endDate))
        .add(1, "day")
        .format("YYYY-MM-DD")
      this.selectedStartDate = start;
      this.selectedEndDate = end;
    },
    setCustom(start: string, end: string) {
      this.selectedStartDate = start;
      this.selectedEndDate = end;
    },
    setAllPeriod() {
      const end = moment(new Date(this.endDate))
        .add(1, "day")
        .format("YYYY-MM-DD")
      this.selectedStartDate = this.startDate;
      this.selectedEndDate = end;
    },
  },
  persist: true, // 使用者選擇區間存入session storage
});
