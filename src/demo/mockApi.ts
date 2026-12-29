// 展示模式（VITE_DEMO=true）專用：攔截所有 axios 請求，改用瀏覽器 localStorage 模擬後端，
// 讓系統可以在 GitHub Pages 上獨立操作，不會連到任何真實後端。
// 造價數字是依照輸入條件推算的「假資料」，僅供展示介面與流程。
// 一般開發與正式建置不會啟用，原本的行為完全不變。
import axios from 'axios'
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import type { EvaluateInput } from '../type/evaluate'
import { PART_LIST } from '../constants/parts'
import { installSafeStorage } from './safeStorage'

type Row = (string | number)[]
type PriceTable = Record<string, Record<string, Row>>
interface Version { _id: string, data_version: string, add_time: string, note: string, data?: PriceTable }
interface Case { info: EvaluateInput, add_time: string, versions: Version[] }
interface DB { cases: Record<string, Case> }

const KEY = 'building-estimate-demo-db'
const SLOTS = 4 // 每個建案可存的版本數（含初始版本）
const M2_TO_PING = 3.3058

// 各工程項目的細項與基準單價（元/㎡），僅為展示用的假資料
const ITEMS: [string, number][][] = [
  [['臨時水電', 320], ['施工圍籬', 180], ['工務所設施', 150]],
  [['安全護欄', 120], ['防墜網', 90], ['勞安設施', 110]],
  [['開挖及運棄', 1450], ['擋土支撐', 1680], ['基礎工程', 980]],
  [['鋼筋', 4200], ['混凝土', 3600], ['模板', 2900]],
  [['砌磚', 620], ['粉刷', 540]],
  [['內牆磁磚', 680], ['地坪磁磚', 720]],
  [['大廳石材', 450], ['外牆石材', 380]],
  [['外牆塗料', 520], ['帷幕牆', 860]],
  [['天花板', 640], ['隔間牆', 580], ['木作', 420]],
  [['內牆油漆', 310], ['鋼構防鏽漆', 140]],
  [['屋頂防水', 360], ['地下室防水', 420]],
  [['欄杆扶手', 280], ['鐵件', 190]],
  [['鋁窗', 760], ['百葉', 120]],
  [['防火門', 340], ['金屬門', 260]],
  [['玻璃', 290], ['五金', 160]],
  [['電梯', 980], ['衛浴設備', 520]],
  [['給排水', 1120], ['電力', 1380], ['消防', 760]],
  [['弱電', 380], ['中央監控', 260]],
  [['植栽', 210], ['景觀鋪面', 230]],
  [['雜項', 180], ['清潔', 90]],
  [['管理費', 960], ['利潤', 1100]],
]

const STRUCTURE_FACTOR: Record<string, number> = { RC: 1, SRC: 1.18, SC: 1.25 }

// 依輸入條件產生一組可重現的造價表
function buildPriceTable(info: EvaluateInput): PriceTable {
  const floors = info.buildingBlocks.reduce((n, b) => n + (Number(b.data.aboveFloorHeight.amount) || 0), 0)
  const basements = info.buildingBlocks.reduce((n, b) => n + (Number(b.data.belowFloorHeight.amount) || 0), 0)
  const factor =
    (STRUCTURE_FACTOR[info.buildingStructure] || 1) *
    (1 + Math.min(floors, 40) * 0.008) *
    (1 + Math.min(basements, 8) * 0.03) *
    (info.excavationMethod === '逆打工法' ? 1.06 : 1)

  let seed = info.projectCode.split('').reduce((s, c) => s + c.charCodeAt(0), 7)
  const jitter = () => {
    seed = (seed * 9301 + 49297) % 233280
    return 0.9 + (seed / 233280) * 0.2
  }

  const table: PriceTable = {}
  PART_LIST.forEach((_, p) => {
    const part: Record<string, Row> = {}
    ITEMS[p].forEach(([name, base], j) => {
      const price = Math.round(base * factor * jitter())
      part[`${String(p + 1).padStart(2, '0')}-${String(j + 1).padStart(2, '0')}`] = row(name, 1, price)
    })
    table[String(p)] = withSum(String(p), part)
  })
  return table
}

function row(name: string | number, qty: number, price: number): Row {
  const cost = Math.round(qty * price)
  return [name, qty, price, cost, Math.round(cost * M2_TO_PING)]
}

// 重新計算每列與小計（編輯數量或單價後）
function withSum(p: string, part: Record<string, Row>): Record<string, Row> {
  const out: Record<string, Row> = {}
  let cost = 0
  let final = 0
  Object.keys(part).forEach((k) => {
    if (k.includes('sum')) return
    const r = row(part[k][0], Number(part[k][1]) || 0, Number(part[k][2]) || 0)
    out[k] = r
    cost += Number(r[3])
    final += Number(r[4])
  })
  out[`${p}-sum`] = ['小計', '', '', cost, final]
  return out
}

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))
const now = () => new Date().toISOString()
const emptySlot = (): Version => ({ _id: '', data_version: '', add_time: '', note: '' })

function sampleInfo(code: string, city: string, district: string, address: string, usage: string, structure: string, floors: number, basements: number, area: number): EvaluateInput {
  return {
    projectCode: code,
    siteLocation: { city, district, address },
    usage,
    buildingStructure: structure,
    excavationMethod: '順打工法',
    retainingMeasures: '連續壁擋土工法',
    buildingArea: Math.round(area * 0.45),
    siteArea: area,
    totalFloorArea: Math.round(area * 0.45 * (floors + basements)),
    buildingBlocks: [{
      name: 'A棟',
      data: {
        belowFloorHeight: { amount: basements, foundation: 2.5, floorHeight: [{ from_: 1, to_: basements, height: 3.4 }] },
        aboveFloorHeight: { amount: floors, floorHeight: [{ from_: 1, to_: floors, height: 3.2 }] },
        atticHeight: { amount: 1, floorHeight: [{ from_: 1, to_: 1, height: 3 }] },
      },
    }],
    parkingSpaces: { car: floors * 4, motor: floors * 5, bike: 20 },
    unitCount: floors * 6,
  }
}

function newCase(info: EvaluateInput, addTime = now()): Case {
  const versions: Version[] = Array.from({ length: SLOTS }, emptySlot)
  versions[0] = { _id: `demo-${info.projectCode}-1`, data_version: '1', add_time: addTime, note: '初始版本', data: buildPriceTable(info) }
  return { info: clone(info), add_time: addTime, versions }
}

function seed(): DB {
  const day = (d: number) => new Date(Date.now() - d * 86400000).toISOString()
  const list = [
    sampleInfo('DEMO-001', '台北市', '信義', '範例路 100 號', '住宅大樓', 'RC', 15, 3, 1800),
    sampleInfo('DEMO-002', '新北市', '板橋', '範例路二段 50 號', '商辦大樓', 'SRC', 24, 5, 2600),
    sampleInfo('DEMO-003', '桃園市', '中壢', '範例路 300 號', '集合住宅', 'RC', 12, 2, 1500),
  ]
  const db: DB = { cases: {} }
  list.forEach((info, i) => { db.cases[info.projectCode] = newCase(info, day(i * 9 + 2)) })
  return db
}

function load(): DB {
  try {
    const db = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (db && db.cases) return db
  } catch { /* 資料毀損就重建 */ }
  const db = seed()
  save(db)
  return db
}
const save = (db: DB) => localStorage.setItem(KEY, JSON.stringify(db))

class DemoError extends Error {
  response: { status: number, data: any }
  constructor(status: number, detail: string) {
    super(detail)
    this.response = { status, data: { detail } }
  }
}

function listRecords(db: DB, p: any) {
  const start = p.start_date ? new Date(p.start_date).getTime() : -Infinity
  const end = p.end_date ? new Date(p.end_date).getTime() + 86400000 : Infinity
  const word = (p.search_word || '').toLowerCase()
  return Object.values(db.cases)
    .filter((c) => {
      const t = new Date(c.add_time).getTime()
      const text = `${c.info.projectCode} ${c.info.siteLocation.city}${c.info.siteLocation.district}${c.info.siteLocation.address} ${c.info.usage}`.toLowerCase()
      return t >= start && t < end && (!word || text.includes(word))
    })
    .sort((a, b) => (Number(p.rank) === 1 ? 1 : -1) * (new Date(a.add_time).getTime() - new Date(b.add_time).getTime()))
    .map((c) => ({
      _id: `demo-${c.info.projectCode}`,
      add_time: c.add_time,
      case_name: c.info.projectCode,
      usage: c.info.usage,
      structures: c.info.buildingStructure,
      address: `${c.info.siteLocation.city}${c.info.siteLocation.district}區${c.info.siteLocation.address}`,
    }))
}

function getCase(db: DB, name: string): Case {
  const c = db.cases[name]
  if (!c) throw new DemoError(404, 'case not found')
  return c
}

function priceResponse(name: string, v: Version) {
  return { case_name: name, data_version: v.data_version, data: v.data }
}

function exportCsv(c: Case, v: Version): string {
  const lines = [['工程項目', '編碼', '項目', '數量(式)', '平均單價(元/㎡)', '造價(元/㎡)', '設計定案(元/坪)'].join(',')]
  Object.keys(v.data || {}).forEach((p) => {
    Object.keys(v.data![p]).forEach((k) => {
      lines.push([PART_LIST[Number(p)], k.includes('sum') ? '' : k, ...v.data![p][k]].join(','))
    })
  })
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  return URL.createObjectURL(blob) + `#${c.info.projectCode}-V${v.data_version}.csv`
}

function handle(path: string, params: any, body: any): any {
  if (path.endsWith('auth/login')) {
    if (!body?.username || !body?.password) throw new DemoError(401, 'Incorrect username or password')
    return { access_token: 'demo-token', token_type: 'bearer' }
  }
  if (path.endsWith('auth/verifytoken')) return { status: 'ok' }

  const db = load()
  const api = path.split('estimate/').pop() || ''

  switch (api) {
    case 'input_info': {
      const info = body as EvaluateInput
      if (db.cases[info.projectCode]) return { status_code: 422, detail: 'case_name already existing' }
      db.cases[info.projectCode] = newCase(info)
      save(db)
      return priceResponse(info.projectCode, db.cases[info.projectCode].versions[0])
    }
    case 'list_records':
      return listRecords(db, params)
    case 'list_data_versions':
      return getCase(db, params.case_name).versions.map(({ data, ...v }) => v)
    case 'get_basic_info':
      return clone(getCase(db, params.case_name).info)
    case 'get_price_table': {
      const c = getCase(db, params.case_name)
      const v = c.versions[Number(params.version) - 1]
      if (!v?._id) throw new DemoError(404, 'version not found')
      return priceResponse(params.case_name, v)
    }
    case 'modify_data': {
      const c = getCase(db, params.case_name)
      const slot = Number(params.data_version) - 1
      if (slot < 1 || slot >= SLOTS) throw new DemoError(422, 'initial version cannot be modified')
      const data: PriceTable = {}
      Object.keys(body.data).forEach((p) => { data[p] = withSum(p, body.data[p]) })
      c.versions[slot] = { _id: `demo-${params.case_name}-${slot + 1}`, data_version: String(slot + 1), add_time: now(), note: params.note || '', data }
      save(db)
      return priceResponse(params.case_name, c.versions[slot])
    }
    case 'export_data': {
      const c = getCase(db, params.case_name)
      return exportCsv(c, c.versions[Number(params.version) - 1] || c.versions[0])
    }
    case 'delete_report': {
      const version = Number(params.version)
      if (version === 0) {
        delete db.cases[params.case_name]
        save(db)
        return listRecords(db, params)
      }
      const c = getCase(db, params.case_name)
      if (version === 1) throw new DemoError(422, 'initial version cannot be deleted')
      c.versions[version - 1] = emptySlot()
      save(db)
      return { status: 'ok' }
    }
    default:
      return {}
  }
}

if (import.meta.env.VITE_DEMO === 'true') {
  installSafeStorage() // 作品集 iframe 裡儲存空間被封鎖時改用記憶體版本
  const adapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
    await new Promise((r) => setTimeout(r, 250))
    const url = `${config.baseURL || ''}${config.url || ''}`
    const body = typeof config.data === 'string' ? JSON.parse(config.data || 'null') : config.data
    try {
      const data = handle(url, config.params || {}, body)
      console.info('[demo] 假資料回應', config.url, data)
      return { data, status: 200, statusText: 'OK', headers: {}, config, request: {} }
    } catch (e) {
      if (e instanceof DemoError) {
        throw Object.assign(new Error(e.message), { isAxiosError: true, config, response: { ...e.response, statusText: 'Error', headers: {}, config } })
      }
      throw e
    }
  }
  axios.defaults.adapter = adapter
}
