import { useEffect, useRef } from 'react'

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const TEST_SITE_KEY = '1x000000000000000000000000000000000AA'

export default function TurnstileWidget({ onToken, resetKey = 0 }) {
  const containerRef = useRef(null)
  const callbackRef = useRef(onToken)
  callbackRef.current = onToken

  useEffect(() => {
    let widgetId
    const notify = (value) => {
      if (typeof callbackRef.current === 'function') callbackRef.current(value)
    }
    let cancelled = false
    const render = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return
      try {
        widgetId = window.turnstile.render(containerRef.current, {
          sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY || TEST_SITE_KEY,
          callback: notify,
          'expired-callback': () => notify(null),
          'error-callback': () => notify(null),
        })
      } catch {
        notify(null)
      }
    }

    if (window.turnstile) render()
    else {
      const script = document.querySelector(`script[src="${SCRIPT_URL}"]`) || document.createElement('script')
      script.async = true
      script.onload = render
      script.onerror = () => notify(null)
      if (!script.parentNode) {
        script.src = SCRIPT_URL
        document.head.appendChild(script)
      }
    }

    return () => {
      cancelled = true
      if (widgetId !== undefined) {
        try { window.turnstile?.remove(widgetId) } catch { /* script unavailable */ }
      }
    }
  }, [resetKey])

  return <div ref={containerRef} className="min-h-[65px]" aria-label="Verifikasi keamanan" />
}
