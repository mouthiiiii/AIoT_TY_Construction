import './demo/mockApi' // 展示模式才會生效，必須是第一個 import
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import router from './router'

import VueDatePicker from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css'

//行事曆套件
import VCalendar from "v-calendar";
import "v-calendar/style.css";

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.component('VueDatePicker', VueDatePicker);

app
.use(pinia)
.use(router)
.use(VCalendar, {})
.mount('#app')
