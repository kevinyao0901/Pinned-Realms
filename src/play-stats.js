// Count visible page visits only. No gameplay events, user choices, campaign tags or referrers.
;(() => {
  const endpoint = 'https://modelwars-players-0901.zg96ftnbm5.chatgpt.site/visit'
  if (location.origin !== 'https://kevinyao0901.github.io' ||
      !/^\/Pinned-Realms\/(mobile|desktop)\.html$/.test(location.pathname) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
  function visit() {
    if (document.visibilityState !== 'visible') return
    document.removeEventListener('visibilitychange', visit)
    try {
      const key = 'PinnedRealms.anonymousVisitor'
      let id = ''
      try { id = localStorage.getItem(key) || '' } catch {}
      if (!/^[a-f0-9]{32}$/.test(id)) {
        id = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('')
        try { localStorage.setItem(key, id) } catch {}
      }
      fetch(endpoint, { method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
        body: id, keepalive: true, headers: {'Content-Type':'text/plain'} }).catch(() => {})
    } catch {} // Privacy settings and network failures never block play.
  }
  document.addEventListener('visibilitychange', visit)
  visit()
})()
