// Aggregate only on the canonical HTTPS deployment. Never count local previews.
;(() => {
  'use strict'
  const site = 'rayan-universe'
  const root = '/rayan-universe/'
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(site) ||
      window !== window.top || location.origin !== 'https://rayanneoh.github.io' ||
      !location.pathname.startsWith(root)) return
  const pages = [
    "cmp-lab/index.html",
    "fluid-detective/index.html",
    "fluid-detective/wake.html",
    "future-star/index.html",
    "gravity-slingshot/index.html",
    "index.html",
    "learn/index.html",
    "lithography-lab/index.html",
    "mnist-ink/index.html",
    "neural-garden/index.html",
    "ocean-forecast/index.html",
    "tide/atlas.html",
    "tide/index.html",
    "tide/lab.html",
    "wafer-detective/index.html"
]
  const path = location.pathname.slice(root.length)
  if (!pages.includes(path.endsWith('/') || !path ? path + 'index.html' : path)) return

  function count() {
    try {
      if (document.visibilityState !== 'visible' || document.prerendering) return
      document.removeEventListener('visibilitychange', count)
      document.removeEventListener('prerenderingchange', count)
      const guard = Symbol.for('rayan-universe.aggregate.v1')
      if (document[guard] || navigator.webdriver || navigator.globalPrivacyControl ||
          [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack]
            .some(flag => /^(1|yes)$/i.test(String(flag)))) return
      document[guard] = true
      void fetch('https://' + site + '.goatcounter.com/count?p=/rayan-universe/', {
        method: 'GET', mode: 'no-cors', credentials: 'omit',
        referrerPolicy: 'no-referrer', cache: 'no-store',
        keepalive: true
      }).catch(() => {})
    } catch { /* Statistics must never interrupt play. */ }
  }
  document.addEventListener('visibilitychange', count)
  document.addEventListener('prerenderingchange', count)
  count()
})()
