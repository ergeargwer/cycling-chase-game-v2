// 輕量無 Cookie 流量與遊玩事件追蹤（GoatCounter）
// 僅於線上 https: 網頁版啟用；本機 dev (localhost/127.0.0.1) 與 Electron (file:) 自動略過。

declare global {
  interface Window {
    goatcounter?: {
      count?: (vars: {
        path: string
        title?: string
        event?: boolean
      }) => void
    }
  }
}

function isLiveWebHost(): boolean {
  if (typeof window === 'undefined') return false
  const { protocol, hostname } = window.location
  if (protocol !== 'https:') return false
  if (hostname === 'localhost' || hostname === '127.0.0.1') return false
  return true
}

/** 發送 GoatCounter 自訂事件（若未設定站點代碼或於離線／本機執行則靜默略過） */
export function trackEvent(path: string, title?: string): void {
  if (!isLiveWebHost()) return
  try {
    window.goatcounter?.count?.({ path, title, event: true })
  } catch {
    // 絕不影響遊戲運行
  }
}

/** 追蹤開始一場追逐（統計最受歡迎的追逐者主題、風格與課表） */
export function trackChaseStart(themeId: string, style: string, planName: string): void {
  trackEvent(`play/start/${style}/${themeId}`, `Start ${style} - ${themeId} (${planName})`)
}

/** 追蹤完成一場訓練 */
export function trackChaseFinish(themeId: string, style: string, planName: string): void {
  trackEvent(`play/finish/${style}/${themeId}`, `Finish ${style} - ${themeId} (${planName})`)
}
