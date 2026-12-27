// Parti comuni alle pagine per il telefono (0.10.9). Nessuna libreria, nessun cookie, nessuna statistica.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const when = (iso) => new Date(iso).toLocaleString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const day = (iso) => new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })

// il testo dell'informativa arriva dall'app del maestro: si tengono solo titoli, paragrafi, elenchi e grassetto, senza attributi
function pulito(html) {
  const ok = new Set(['H2', 'P', 'UL', 'LI', 'B'])
  const src = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html').body.firstChild
  const copia = (n, dest) => n.childNodes.forEach((c) => {
    if (c.nodeType === 3) dest.appendChild(document.createTextNode(c.textContent))
    else if (c.nodeType === 1 && !['SCRIPT', 'STYLE', 'TEMPLATE'].includes(c.tagName)) { const e = ok.has(c.tagName) ? document.createElement(c.tagName) : document.createDocumentFragment(); copia(c, e); dest.appendChild(e) }
  })
  const out = document.createElement('div')
  if (src) copia(src, out)
  return out.innerHTML
}

async function chiama(funzione, corpo) {
  const r = await fetch(window.SCHERMA_PLUS.funzioni + '/' + funzione, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
  return r.json()
}

// riquadro del codice di verifica: "Mandami il codice", poi le 6 cifre
function bloccoCodice(contatti, conferma) {
  const scelta = contatti.length > 1
    ? '<p>A chi mandiamo il codice?</p>' + contatti.map((c) => '<button class="secondario" data-a="' + c.n + '">' + esc(c.chi) + ': ' + esc(c.email) + '</button>').join('')
    : '<p>Per sicurezza ti mandiamo un codice a <b>' + esc(contatti[0].email) + '</b>.</p><button class="secondario" data-a="' + contatti[0].n + '">Mandami il codice</button>'
  return '<div class="carta" id="codice"><h2>Codice di verifica</h2>' + scelta + '<p class="tenue" id="inviato"></p>' +
    '<label for="cifre">Codice ricevuto</label><input id="cifre" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="······">' + (conferma || '') + '</div>'
}

function collegaCodice(box, manda) {
  box.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', async () => {
    const out = document.getElementById('inviato')
    out.textContent = 'Mando il codice…'
    try {
      const r = await manda(Number(b.dataset.a))
      out.textContent = r.ok ? 'Codice mandato a ' + r.inviato + '. Vale 10 minuti; se non arriva guarda anche nella posta indesiderata.' + (r.prova ? ' (Prova: il codice te lo dice il maestro.)' : '') : r.motivo
    } catch { out.textContent = 'Non riesco a collegarmi. Riprova.' }
  }))
}
