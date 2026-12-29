// 作品嵌在作品集的 iframe 裡時，有些瀏覽器設定（追蹤防護、封鎖第三方 Cookie）會擋掉 iframe 的儲存空間，
// 一讀 localStorage / sessionStorage 就丟錯，登入或存資料會失敗。
// 這時改用存在記憶體的版本（重新整理後清空），讓展示可以繼續操作。
function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(String(k)) ?? null,
    setItem: (k: string, v: string) => {
      data.set(String(k), String(v))
    },
    removeItem: (k: string) => {
      data.delete(String(k))
    },
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size
    },
  }
}

export function installSafeStorage(): void {
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      const s = window[name]
      s.setItem('__storage_test__', '1')
      s.removeItem('__storage_test__')
    } catch {
      try {
        Object.defineProperty(window, name, { value: memoryStorage(), configurable: true })
        console.warn(`[demo] 瀏覽器封鎖了 ${name}，改用暫存在記憶體的版本`)
      } catch (e) {
        console.error(`[demo] 無法替換 ${name}`, e)
      }
    }
  }
}
