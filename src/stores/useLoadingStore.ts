import { defineStore } from "pinia";

export const useLoadingStore = defineStore('loadingStore', {
  state: () => ({ loading: false }),
  actions: {
    startLoading() {
      this.loading = true;
    },
    endLoading() {
      this.loading = false;
    },
  },
});
