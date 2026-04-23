<script lang="ts" setup>
import { onMounted, onUnmounted, ref, computed } from "vue";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import { Icon } from "@iconify/vue";
import { useVersionStore } from "../../stores/versionStore";
import { useResultStore } from "../../stores/resultStore";
import { useEvaluateStore } from "../../stores/evaluateStore";
import { useToastStore } from "../../stores/toastStore";
import { onClickOutside } from "@vueuse/core";
import Tab from "../../components/Tab.vue";
import InfoCard from "../../components/InfoCard.vue";
import Dialog from "../../components/Dialog.vue";
import Select from "../../components/Select.vue";

const router = useRouter();
const versionStore = useVersionStore();
const resultStore = useResultStore();
const evaluateStore = useEvaluateStore();
const toastStore = useToastStore();

const tableHead = [
  "編碼",
  "項目",
  "數量(式)",
  "平均單價(元/㎡)",
  "造價(元/㎡)",
  "設計定案(元/坪)",
];

const openingTables = ref<string[]>([])

const dialogSaveOpen = ref<boolean>(false);
const dialogEditRemindOpen = ref<boolean>(false);

const versionNote = ref<string>("");
const activeTab = ref<string>("");
const versionToggle = ref<boolean>(false);
const versionRef = ref<HTMLDivElement | null>(null);
const versionSlotFill = ref<boolean>(false)
const versionCoverValue = ref<string>('')
const versionCoverIndex = ref<number>(NaN)

const isEditing = ref<boolean>(false);
const dataEditing = ref<[string, Record<string, (string | number)[]>][]>([]);

const submitLoading = ref<boolean>(false)
// 用來儲存暫停的導航邏輯
const pendingToRoute = ref<string | null>(null)

const versionNameList = computed(() => {
  const list = versionStore.list.map((e, index) => {
    if(index === 0) {
      return '初始版本 - 不可選取'
    }
    if(e._id) {
      return e.note?e.note:'未命名'
    } else {
      return `( 空位${index + 1} )`
    }
  })
  return list
})

const editAmount = computed(() => {
  return resultStore.editTimes.reduce((sum, current) => sum + current, 0)
})

const partAmount = computed(() => {
  return resultStore.data.reduce((sum, current) => {
    return sum + current[1][`${current[0]}-sum`][current[1][`${current[0]}-sum`].length - 1]
  }, 0)
})

const dialogIntro = computed(() => {
  if(versionSlotFill.value) return "請選擇儲存空間"
  switch (versionStore.active === "1") {
    case true:
      return "由於您正在編輯「原始分析檔案」，系統無法覆蓋原檔，將自動另存為新版本 V2.0";
    case false:
      return "您已對檔案做出變更。請選擇要將變更儲存到現有檔案，或另存版本 V3.0";
    default:
      break;
  }
});

const emitsVersionCover = (e: string, index: number) => {
  versionCoverValue.value = e
  versionCoverIndex.value = index
  console.log(index)
}

const handleViewList = () => {
  router.push("/Log");
};

const handleVersionToggle = () => {
  versionToggle.value = !versionToggle.value;
};

const handleVersion = (item: { data_version: string }) => {
  console.log(item.data_version, versionStore.active)
  if (isEditing.value && editAmount.value > 0) {
    toastStore.update({
      text: '編輯未完成',
      status: 'error',
      life: 10000
    })
    return
  }
  console.log(item.data_version, versionStore.active)
  if (item.data_version.toString() === versionStore.active.toString()) return;
  isEditing.value = false
  versionStore.activeChange(item.data_version.toString());
  resultStore.apiPostGetPriceTable(
    resultStore.case_name,
    Number(versionStore.active)
  );
};

const closeVersionTab = () => {
  versionToggle.value = false;
};

const emitsTab = (e: string) => {
  activeTab.value = e;
};

const edit = () => {
  isEditing.value = true;
  dataEditing.value = JSON.parse(JSON.stringify(resultStore.data)); // 區分記憶體儲存位置
};

const editComplete = () => {
  if (editAmount.value === 0) {
    isEditing.value = false
    return
  }
  for(let i=0;i<versionStore.list.length;i++) {
    if(!versionStore.list[i]._id) {
      break;
    } else {
      if(i === versionStore.list.length - 1) {
        versionSlotFill.value = true
      }
      continue
    }
  }

  const activeVersion = Number(versionStore.active)
  versionSlotFill.value = true
  dialogSaveOpen.value = true;
  if (activeVersion === 1) {
    versionNote.value = '初始版本'
  } else {
    versionNote.value = versionStore.list[activeVersion - 1].note
  }
};

const editSubmit = () => {
  if (submitLoading.value) return
  submitLoading.value = true
  console.log(versionNote.value);
  const submitData: Record<string, Record<string, (string | number)[]>> = {};
  for (let i = 0; i < dataEditing.value.length; i++) {
    const row = dataEditing.value[i];
    if (!Array.isArray(row) || typeof row[0] !== "string") continue;

    const [key, reset] = row as [string, Record<string, (string | number)[]>];
    submitData[key] = reset;
  }
 
  resultStore.apiPostModifyData(versionNote.value, {
      case_name: resultStore.case_name,
      data_version: versionCoverIndex.value + 1,
      data: submitData
  }).then(() => {
    submitLoading.value = false
    toastStore.update({
        text: '儲存成功',
        status: 'success',
        life: 10000
    })
    versionStore.apiPostListDataVersions(resultStore.case_name)
    versionStore.activeChange((versionCoverIndex.value + 1).toString())
    resultStore.editTimesReset()
    closeDialogSave()
    isEditing.value = false
  }).catch((error) => {
    console.error(error)
    toastStore.update({
        text: '儲存失敗',
        status: 'error',
        life: 10000
    })
    resultStore.editTimesReset()
    closeDialogSave()
    isEditing.value = false
  })
};

const handleTableOpen = (name: string) => {
  if (openingTables.value.includes(name)) {
    openingTables.value.splice(openingTables.value.indexOf(name), 1)
  } else {
    openingTables.value.push(name)
  }
  console.log(openingTables.value)
}

const closeDialogEditRemind = () => {
  dialogEditRemindOpen.value = false
}

const closeDialogSave = () => {
  if (submitLoading.value) return
  versionCoverValue.value = ''
  versionCoverIndex.value = NaN
  versionNote.value = ''
  dialogSaveOpen.value = false;
};

const exportData = () => {
  resultStore.apiPostExportData();
};

const deleteVersion = (index: number) => {
  console.log(Number(versionStore.list[index].data_version), Number(versionStore.active))
  resultStore.apiPostDeleteReport(resultStore.case_name, Number(versionStore.list[index].data_version))
    .then((res) => {
      console.log(versionStore.list)
      if(Number(versionStore.list[index].data_version) === Number(versionStore.active)) {
        versionStore.list[index] = {
          _id: '',
          data_version: '',
          add_time: '',
          note: ''
        }
        // 如果刪除當前版本的情況：判斷除了當前版本以外最新的版本 => 撈那筆資料顯示
        const latestIndex = versionStore.list.reduce((maxIndex, current, index, array) => {
          const currentTime = new Date(current.add_time);
          const maxTime = new Date(array[maxIndex]?.add_time);

          const isCurrentValid = current.add_time && !isNaN(currentTime.getTime());
          const isMaxValid = array[maxIndex]?.add_time && !isNaN(maxTime.getTime());

          if (!isCurrentValid) return maxIndex;
          if (!isMaxValid) return index;

          return currentTime > maxTime ? index : maxIndex;
        }, 0);
        versionStore.activeChange((latestIndex + 1).toString())
        resultStore.apiPostGetPriceTable(
          resultStore.case_name,
          latestIndex + 1
        )
        
      }
      versionStore.list[index] = {
          _id: '',
          data_version: '',
          add_time: '',
          note: ''
        }
      console.log(res)
      toastStore.update({
        text: '刪除成功',
        status: 'success',
        life: 10000
      })
    })
    .catch((err) => {
      console.error(err)
      toastStore.update({
        text: '刪除失敗',
        status: 'error',
        life: 10000
      })
    })
//  else {
//     console.log('直接刪除')
    
//   }
}

const handleDataChange = (
  price: [],
  i: number,
  key: string | number,
  index: number
) => {
  dataEditing.value[index][1][key][3] = Math.round(Number(dataEditing.value[index][1][key][1]) * Number(dataEditing.value[index][1][key][2]))
  dataEditing.value[index][1][key][4] = Math.round(Number(dataEditing.value[index][1][key][1]) * Number(dataEditing.value[index][1][key][2]) / 0.3025)
  const targetKey = `${key.toString().slice(0, 3)}sum`
  const target = dataEditing.value[index][1]

  target[targetKey][3] = 0
  target[targetKey][4] = 0

  for (const k in target) {
    target[targetKey][3] += Number(target[k][3])
    target[targetKey][4] += Number(target[k][4])
  }
  if (price[i] === resultStore.data[index][1][key][i]) {
    resultStore.editTimes[index]--
  } else {
    resultStore.editTimes[index]++
  }
};

// 用戶點擊彈窗的「確認」按鈕
function confirmLeave() {
  console.log('confirm')
  dialogEditRemindOpen.value = false
  isEditing.value = false
  if (pendingToRoute.value) {
    // 真正跳轉
    router.push(pendingToRoute.value)
  }
  pendingToRoute.value = null
}

// 用戶點擊彈窗的「取消」按鈕
function cancelLeave() {
  dialogEditRemindOpen.value = false
  pendingToRoute.value = null
}

onMounted(() => {
  onClickOutside(versionRef, () => closeVersionTab());
  console.log(versionStore.active);
});
onUnmounted(() => {
  evaluateStore.reset();
  resultStore.reset();
  resultStore.editTimesReset();
});
// 路由離開前的守衛
onBeforeRouteLeave((to, _from, next) => {
  if(isEditing.value && editAmount.value !== 0) {
    pendingToRoute.value = to.fullPath // 儲存目標路由
    dialogEditRemindOpen.value = true
    next(false) // 阻擋跳轉
  } else {
    next() // 放行
  }
})
</script>
<template>
  <div class="detail">
    <Dialog v-if="dialogEditRemindOpen" @close="closeDialogEditRemind">
      <template #content>
        <div class="dialog-content">
          <div class="dialog-title">編輯尚未儲存</div>
          <div class="dialog-intro">離開將遺失當前編輯紀錄!</div>
        </div>
      </template>
      <template #footer>
        <div class="dialog-footer">
          <button class="secondary-btn mr-16" type="button" @click="cancelLeave">
            取消
          </button>
          <button class="primary-btn" type="button" @click="confirmLeave">
            確認
          </button>
        </div>
      </template>
    </Dialog>
    <Dialog v-if="dialogSaveOpen" @close="closeDialogSave">
      <template #content>
        <div class="dialog-content">
          <div class="dialog-intro">{{ dialogIntro }}</div>
          <Select class="version-select"
            :option="versionNameList"
            :activeValue="versionCoverValue"
            :disableOption="[0]"
            placeholder=""
            @value="emitsVersionCover"
          ></Select>
          <div class="version-note">
            <div class="note-title">版本備註({{ versionNote.length }}/12)</div>
            <input
              class="note-value"
              type="text"
              v-model="versionNote"
              maxlength="12"
            />
          </div>
        </div>
      </template>
      <template #footer>
        <div class="dialog-footer">
          <button
            class="secondary-btn mr-16"
            type="button"
            @click="closeDialogSave"
            :disabled="submitLoading"
          >
            取消
          </button>
          <button class="primary-btn" type="button" @click="editSubmit" :disabled="versionCoverValue.length === 0">
            <div v-if="!submitLoading">確認</div>
            <div class="loading" v-else></div>
          </button>
        </div>
      </template>
    </Dialog>
    <div class="header">
      <div class="nav-main">
        <button class="btn-list" type="button" @click="handleViewList">
          <Icon icon="mingcute:down-line" width="20" height="20" />
        </button>
        <div>預估結果</div>
        <Tab class="tab" :list="['預估結果', '建案資料']" @change="emitsTab" />
      </div>
      <div class="nav-minor" v-if="activeTab === '預估結果'">
        <button
          class="secondary-btn"
          type="button"
          @click="edit"
          v-if="!isEditing"
        >
          <Icon class="icon" icon="ic:outline-edit" width="20" height="20" />
          <div>數據編輯</div>
        </button>
        <button
          class="secondary-btn"
          type="button"
          @click="editComplete"
          v-else
        >
          <Icon class="icon" icon="ic:outline-edit" width="20" height="20" />
          <div>完成編輯</div>
        </button>
        <button class="primary-btn" type="button" @click="exportData">
          <Icon
            class="icon"
            icon="fluent:arrow-export-up-16-filled"
            width="20"
            height="20"
          />
          <div>匯出預估數據</div>
        </button>
      </div>
    </div>
    <div class="main">
      <div
        class="version-log"
        :style="{
          right: versionToggle ? '0' : '-321px',
        }"
        ref="versionRef"
      >
        <button class="handle-btn" type="button" @click="handleVersionToggle">
          <Icon class="icon" icon="ion:file-tray" width="20" height="20" />
          版 本 紀 錄
        </button>
        <ul class="version-list">
          <li class="version-action">
            <button type="button" @click="closeVersionTab">
              <Icon icon="icon-park:close-small" width="20" height="20" />
            </button>
          </li>
          <li
            class="version-item"
            v-for="(item, index) in versionStore.list"
            :style="{
              outline:
                item.data_version.toString() === versionStore.active
                  ? '2px solid var(--brand-05)'
                  : '',
            }"
          >
            <div
              class="item-wrapper"
              
              
              v-if="item.add_time || item.data_version || item.note"
            >
              <button class="item-head" type="button" @click="handleVersion(item)">
                <Icon
                  icon="mingcute:folder-open-line"
                  width="24"
                  height="24"
                  color="var(--brand-05)"
                />
                <div class="name">{{ index === 0? '初始版本':item.note?item.note:'未命名' }}</div>
              </button>
              <div class="item-content">
                <div class="date">
                  <div>創建日期</div>
                  <div>{{ item.add_time.split('T')[0] }}</div>
                </div>
                <div class="mark" v-if="index === 0">初始版本不可刪除</div>
                <button class="delete-btn" type="button" v-else @click="deleteVersion(index)">
                  <Icon icon="mingcute:delete-line" width="16" height="19" />
                </button>
              </div>
            </div>
            <div class="no-item" v-else>
              <Icon icon="mingcute:file-line" width="20" height="20" />
              <div>尚未建立版本</div>
            </div>
          </li>
          <li class="version-footer">
            <Icon
              icon="mingcute:information-line"
              width="20"
              height="20"
              color="var(--brand-05)"
            />
            <div>
              每筆建案最多可建立 4 個版本，可透過編輯新增或覆蓋版本資料內容。
            </div>
          </li>
        </ul>
      </div>
      <InfoCard height="calc(100vh - 288px)" v-if="activeTab === '建案資料'" />
      <div class="card" v-if="activeTab === '預估結果'">
        <div class="card-header">
            <div class="header-major">
                <div class="info-wrapper">
                    <div class="key">建案編號</div>
                    <div class="value ml-8">{{ resultStore.case_name }}</div>
                </div>
                <div class="info-wrapper">
                    <div class="key">版本紀錄</div>
                    <div class="value ml-8">V{{ resultStore.data_version }}.0</div>
                </div>
                <div class="info-wrapper" v-if="isEditing">
                    <div class="key">總共編輯：</div>
                    <div class="value ml-8">{{ editAmount }}</div>
                    <div class="key ml-8">項</div>
                </div>
            </div>
            <div class="header-minor">
                <div class="info-wrapper" v-if="isEditing">
                    <div>編輯中</div>
                    <Icon icon="ic:outline-edit" widht="20" height="20" />
                </div>
            </div>
        </div>
        <ul class="part-wrapper">
          <li
            class="part"
            :style="{
              // maxHeight: openingTables.includes(resultStore.partList[Number(index)])?'68px':'1000px'
            }"
            v-for="(table, index) in isEditing ? dataEditing : resultStore.data"
          >
            <div class="part-header">
              <div class="part-title">
                <div class="mr-20">編碼{{ table[0] }}</div>
                <div class="mr-20">
                  {{ resultStore.partList[Number(index)] }}
                </div>
                <div class="edit-progress" v-if="isEditing">
                  <div>已編輯：</div>
                  <div class="brand-05 ml-8">{{ resultStore.editTimes[index] }}</div>
                  <div class="ml-8">項</div>
                </div>
              </div>
              <button type="button" @click="handleTableOpen(resultStore.partList[Number(index)])">
                <Icon class="expand-icon" icon="mingcute:down-line" width="20" height="20" :style="{
                rotate: openingTables.includes(resultStore.partList[Number(index)])?'-180deg':''
              }" />
              </button>
            </div>
            <div class="datatable" :style="{
              height: openingTables.includes(resultStore.partList[Number(index)])?'':'0px',
              marginTop: openingTables.includes(resultStore.partList[Number(index)])?'':'0px'
            }">
              <ul class="datatable-head">
                <li v-for="item in tableHead">{{ item }}</li>
              </ul>
              <div class="datatable-body">
                <ul class="datatable-body-content">
                  <li class="list-wrapper" v-for="(price, key) in table[1]">
                    <ul class="content-list">
                      <li>{{ String(key).includes("sum") ? "" : key }}</li>
                      <li class="content-items" v-for="(info, i) in price">
                        <div v-if="!isEditing || i === 0 || i === 3 || i === 4">
                          {{ info }}
                        </div>
                        <input
                          type="number"
                          v-if="
                            isEditing &&
                            (i === 1 || i === 2) &&
                            !key.toString().includes('sum')
                          "
                          :style="{ color: price[i] !== resultStore.data[index][1][key][i]?'var(--brand-05)':'' }"
                          v-model="price[i]"
                          @change="
                            handleDataChange(price, i, key, index)
                          "
                        />
                        <Icon class="icon" icon="ic:outline-edit" width="20" height="20" color="var(--brand-05)" v-if="isEditing &&
                            (i === 1 || i === 2) &&
                            !key.toString().includes('sum') &&
                            price[i] !== resultStore.data[index][1][key][i]" />
                        <div class="orgin-value" v-if="isEditing &&
                            (i === 1 || i === 2) &&
                            !key.toString().includes('sum') &&
                            price[i] !== resultStore.data[index][1][key][i]">原值：{{ resultStore.data[index][1][key][i] }}</div>
                      </li>
                    </ul>
                  </li>
                </ul>
              </div>
            </div>
          </li>
          <li class="part-amount" v-if="resultStore.data.length">
            <div class="part-title">合計</div>
            <div class="part-amount-value">
              <div class="brand-04 mr-5">{{ partAmount }}</div>
              (元/坪)
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.detail {
  padding: 48px;
  .dialog-content {
    padding-right: 20px;
    padding-left: 20px;
    .dialog-title {
      font-family: Noto Sans TC;
      font-size: 22px;
      font-weight: 500;
      color: var(--brand-05);
      margin-bottom: 8px;
    }
    .dialog-intro {
      font-family: Noto Sans TC;
      font-size: 18px;
      font-weight: 400;
      color: var(--neutral-05);
      margin-bottom: 24px;
    }
    .version-select {
      margin-bottom: 24px;
    }
    .version-note {
      .note-title {
        margin-bottom: 8px;
        font-family: Noto Sans TC;
        font-size: 18px;
        font-weight: 400;
        color: var(--neutral-05);
      }
      .note-value {
        width: 100%;
        height: 40px;
        border: 1px solid var(--neutral-02);
        border-radius: var(--radius-input);
        box-sizing: border-box;
        font-family: Noto Sans TC;
        font-size: 18px;
        font-weight: 400;
        color: var(--neutral-05);
        padding-right: 16px;
        padding-left: 16px;
      }
    }
  }
  .dialog-footer {
    display: flex;
    align-items: center;
    justify-content: end;
    margin-right: 20px;
    margin-left: 20px;
    .primary-btn {
      height: 40px;
      padding-right: 30px;
      padding-left: 30px;
      border-radius: 5px;
      background: var(--brand-05);
      color: #ffffff;
      font-family: Noto Sans TC;
      font-size: 18px;
      font-weight: 400;
      &:disabled {
        background: var(--neutral-02);
      }
      .loading {
        border-radius: 50%;
        border: 4px solid var(--neutral-01);
        border-right: 4px solid transparent;
        width: 18px;
        height: 18px;
        animation: rotate 1s infinite linear;
        @keyframes rotate {
          0% {
            rotate: 0deg;
          } 100% {
            rotate: 360deg;
          }
        }
      }
    }
    .secondary-btn {
      height: 40px;
      padding-right: 30px;
      padding-left: 30px;
      border-radius: 5px;
      background: #bae5ff;
      color: var(--brand-05);
      font-family: Noto Sans TC;
      font-size: 18px;
      font-weight: 400;
    }
    .mr-16 {
      margin-right: 16px;
    }
  }
  .header {
    display: flex;
    justify-content: space-between;
    height: 40px;
    .nav-main {
      display: flex;
      align-items: center;
      font-family: Noto Sans TC;
      font-weight: 500;
      font-size: 22px;
      color: #383a47;
      height: 40px;
      .btn-list {
        rotate: 90deg;
      }
      .tab {
        margin-left: 12px;
      }
    }
    .nav-minor {
      display: flex;
      align-items: center;
      .secondary-btn {
        height: 40px;
        border-radius: 10px;
        background: var(--brand-03);
        color: var(--brand-05);
        font-family: Noto Sans TC;
        font-size: 18px;
        font-weight: 400;
        display: flex;
        justify-content: center;
        align-items: center;
        padding-left: 30px;
        padding-right: 30px;
        margin-right: 22px;
        .icon {
          margin-right: 10px;
        }
      }
      .primary-btn {
        height: 40px;
        border-radius: 10px;
        background: var(--brand-05);
        color: var(--neutral-00);
        font-family: Noto Sans TC;
        font-size: 18px;
        font-weight: 400;
        display: flex;
        justify-content: center;
        align-items: center;
        padding-left: 30px;
        padding-right: 30px;
        .icon {
          margin-right: 10px;
        }
      }
    }
  }
  .main {
    margin-top: 24px;
    .version-log {
      position: fixed;
      z-index: 100;
      right: 0;
      transition: right 0.3s;
      display: flex;
      .handle-btn {
        height: 136px;
        writing-mode: vertical-rl;
        border-radius: 10px 0 0 10px;
        background: var(--brand-05);
        padding: 8px;
        font-family: Noto Sans TC;
        font-size: 18px;
        font-weight: 400;
        color: var(--neutral-00);
        box-shadow: 0px 6px 12px -6px rgba(24, 39, 75, 0.12),
          0px 8px 24px -4px rgba(24, 39, 75, 0.08);
        .icon {
          margin-bottom: 4px;
        }
      }
      .version-list {
        padding: 8px 16px 16px 16px;
        border-radius: 0 0 0 10px;
        background: var(--neutral-00);
        box-shadow: -4px 4px 24px 3px rgba(0, 0, 0, 0.05);
        .version-action {
          display: flex;
          align-items: center;
          justify-content: end;
          height: 20px;
          margin-bottom: 8px;
          button {
            height: 20px;
            padding: 0;
          }
        }
        .version-item {
          border: 1px solid var(--neutral-01);
          border-radius: 8px;
          overflow: hidden;
          &:not(:last-of-type) {
            margin-bottom: 10px;
          }
          &:hover {
            outline: 2px solid var(--brand-03);
          }
          .item-wrapper {
            padding: 0;
            width: 100%;
            .item-head {
              display: grid;
              align-items: center;
              grid-template-columns: 24px 1fr;
              column-gap: 12px;
              width: 100%;
              height: 48px;
              background: #FFFFFF;
              padding-left: 20px;
              padding-right: 20px;
              .name {
                display: flex;
                justify-content: start;
                font-family: Noto Sans TC;
                font-size: 18px;
                color: #1E283C;
              }            
            }
            .item-content {
              height: 48px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding-left: 20px;
              padding-right: 20px;
              font-family: Noto Sans TC;
              font-size: 14px;
              font-weight: 400;
              background: #EFF0F7;
              .date {
                display: grid;
                grid-template-columns: auto auto;
                column-gap: 9px;
              }
              .mark {
                font-size: 12px;
                color: var(--neutral-02);
              }
              .delete-btn {
                width: fit-content;
              }
            }
          }
          .no-item {
            height: 96px;
            font-family: Noto Sans TC;
            font-size: 18px;
            font-weight: 400;
            color: var(--neutral-02);
            display: flex;
            justify-content: center;
            align-items: center;
          }
        }
        .version-footer {
          display: grid;
          grid-template-columns: 20px 265px;
          column-gap: 4px;
          font-family: Noto Sans TC;
          font-size: 14px;
          font-weight: 400;
          color: var(--neutral-05);
        }
      }
    }
    .card {
      padding: 20px;
      background: var(--neutral-00);
      border-radius: 10px;
      box-sizing: border-box;
      .card-header {
        display: flex;
        justify-content: space-between;
        height: 24px;
        .header-major {
            display: flex;
            .info-wrapper {
              display: flex;
              &:not(:first-of-type) {
                margin-left: 24px;
              }
              .key {
                font-family: Noto Sans TC;
                font-size: 18px;
                font-weight: 400;
                color: #4b5363;
              }
              .value {
                font-family: Noto Sans TC;
                font-size: 18px;
                font-weight: 400;
                color: var(--brand-05);
              }
              .ml-8 {
                margin-left: 8px;
              }
            }
        }
        .header-minor {
            display: flex;
            .info-wrapper {
                display: grid;
                grid-template-columns: auto auto;
                column-gap: 8px;
                align-items: center;
                font-family: Noto Sans TC;
                font-size: 18px;
                color: #0084D1;
            }
        }
      }
      .part-wrapper {
        margin-top: 24px;
        display: grid;
        row-gap: 24px;
        overflow: auto;
        max-height: calc(100vh - 328px);
        padding-right: 8px;
        .part {
          padding: 20px;
          background: #eff0f7;
          border-radius: 10px;
          overflow: hidden;
          transition: max-height 0.3s;
          .part-header {
            display: flex;
            justify-content: space-between;
            font-family: Noto Sans TC;
            font-size: 18px;
            font-weight: 400;
            color: var(--neutral-04);
            .part-title {
              display: flex;
              .edit-progress {
                display: flex;
              }
              .mr-20 {
                margin-right: 20px;
              }
              .brand-05 {
                color: var(--brand-05);
              }
              .ml-8 {
                margin-left: 8px;
              }
            }
            .expand-icon {
              transition: rotate 0.3s;
            }
          }
          .datatable {
            margin-top: 14px;
            border-radius: 10px;
            
            overflow: hidden;
            .datatable-head {
              background: var(--brand-01);
              display: grid;
              align-items: center;
              grid-template-columns: 64px 250px 1fr 1fr 1fr 1fr;
              column-gap: 8px;
              padding-right: 16px;
              padding-left: 16px;
              height: 32px;
              li {
                padding-left: 8px;
                padding-right: 8px;
              }
            }
            .datatable-body {
              font-family: Noto Sans TC;
              font-weight: 400;
              font-size: 16px;
              color: var(--neutral-04);
              background: var(--neutral-00);
              .datatable-body-content {
                .list-wrapper {
                  &:last-of-type {
                    border-top: 1px solid var(--neutral-01);
                  }
                  .content-list {
                    height: 56px;
                    display: grid;
                    align-items: center;
                    grid-template-columns: 64px 250px 1fr 1fr 1fr 1fr;
                    column-gap: 8px;
                    margin-right: 16px;
                    margin-left: 16px;
                    li {
                      padding-left: 8px;
                      padding-right: 8px;
                    }
                    .content-items {
                      position: relative;
                      display: flex;
                      align-items: center;
                      input {
                        width: 100%;
                        height: 40px;
                        box-sizing: border-box;
                        padding-left: 16px;
                        padding-right: 16px;
                        font-family: Noto Sans TC;
                        font-size: 18px;
                        color: var(--neutral-05);
                        border: 1px solid var(--neutral-02);
                        border-radius: var(--radius-input);
                      }
                      .icon {
                        margin-left: -36px;
                      }
                      .orgin-value {
                        position: absolute;
                        display: none;
                        z-index: 30;
                        left: 90%;
                        width: fit-content;
                        white-space: nowrap;
                        border-radius: 5px;
                        background: #575757B2;
                        backdrop-filter: blur(1.5px);
                        font-family: Noto Sans TC;
                        font-size: 12px;
                        color: #FFFFFF;
                        padding: 3px 5px;
                      }
                      &:hover {
                        .orgin-value {
                          display: block;
                        }
                      }
                    }
                  }
                }
              }
              .datatable-body-footer {
                height: 48px;
              }
            }
          }
        }
        .part-amount {
          display: flex;
          justify-content: space-between;
          background: var(--brand-01);
          border-radius: 10px;
          padding: 20px;
          font-family: Noto Sans TC;
          font-weight: 400;
          font-size: 18px;
          color: var(--neutral-05);
          .part-amount-value {
            display: flex;
          }
          .brand-04 {
            color: var(--brand-05);
          }
          .mr-5 {
            margin-right: 5px;
          }
        }
      }
    }
  }
}
</style>
