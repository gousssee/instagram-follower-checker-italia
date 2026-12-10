(async () => {
  "use strict";
  // Solo lettura: non toglie follow e non invia dati fuori da Instagram.
  if (!location.hostname.endsWith("instagram.com")) return console.error("Esegui lo script su www.instagram.com");

  const APP_ID = "936619743392459";
  const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
  const el = (tag, props = {}, ...figli) => {
    const nodo = Object.assign(document.createElement(tag), props);
    nodo.append(...figli);
    return nodo;
  };

  const CSS = `
    :host{all:initial}
    *{box-sizing:border-box;margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
    .p{--bg:#fff;--fg:#1d1a2b;--mute:#6d697c;--line:#e8e6ef;--acc:#a3195b;position:fixed;top:0;right:0;bottom:0;width:min(400px,100%);z-index:2147483647;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);box-shadow:-12px 0 40px #0004}
    @media(prefers-color-scheme:dark){.p{--bg:#191724;--fg:#f1eff8;--mute:#a5a0b8;--line:#312e42;--acc:#ff7ab2}}
    header{padding:20px 20px 0}
    .top{display:flex;justify-content:space-between;align-items:start;gap:12px}
    h1{font-size:23px;line-height:1.2}
    .stato{margin-top:8px;font-size:13px;line-height:1.4;color:var(--mute)}
    button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
    .x{font-size:26px;line-height:1}
    nav{display:flex;gap:20px;margin-top:16px;border-bottom:1px solid var(--line)}
    nav button{padding:8px 0;font-size:14px;color:var(--mute);border-bottom:2px solid transparent}
    nav button[aria-pressed=true]{color:var(--fg);border-color:var(--acc);font-weight:600}
    input{margin:12px 20px;padding:9px 12px;font-size:14px;color:inherit;background:transparent;border:1px solid var(--line);border-radius:8px}
    ul{list-style:none;flex:1;overflow:auto;padding:0 20px 20px}
    a{display:flex;align-items:center;gap:12px;padding:10px 0;color:inherit;text-decoration:none;border-bottom:1px solid var(--line)}
    .av{flex:none;width:44px;height:44px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:var(--line);font-weight:600}
    .av img{width:100%;height:100%;object-fit:cover}
    .n{min-width:0;font-size:13px;color:var(--mute);overflow-wrap:anywhere}
    .n b{display:block;font-size:14px;color:var(--fg)}
    .vuoto{padding:24px 0;font-size:14px;line-height:1.5;color:var(--mute)}
    :focus-visible{outline:2px solid var(--acc);outline-offset:2px}`;

  document.getElementById("pannello-follow")?.remove();
  const host = el("div", { id: "pannello-follow" });
  host.addEventListener("keydown", (e) => e.stopPropagation());

  const titolo = el("h1", { textContent: "Controllo in corso" });
  const stato = el("p", { className: "stato", textContent: "Lascia aperta questa scheda." });
  const chiudi = el("button", { className: "x", textContent: "×", title: "Chiudi", onclick: () => host.remove() });
  const tabPersi = el("button", { onclick: () => apri("persi") });
  const tabNon = el("button", { onclick: () => apri("non") });
  const cerca = el("input", { type: "search", placeholder: "Cerca per nome", oninput: () => disegna() });
  const elenco = el("ul");
  host.attachShadow({ mode: "open" }).append(
    el("style", { textContent: CSS }),
    el("div", { className: "p" },
      el("header", {}, el("div", { className: "top" }, titolo, chiudi), stato, el("nav", {}, tabPersi, tabNon)),
      cerca, elenco)
  );
  document.body.append(host);

  let persi = [], nonRicambiano = [], scheda = "persi", pronto = false, primaVolta = false;

  function riga(u) {
    const avatar = el("span", { className: "av", textContent: (u.username[0] || "?").toUpperCase() });
    if (u.foto) {
      const img = el("img", { alt: "", referrerPolicy: "no-referrer" });
      img.onload = () => avatar.replaceChildren(img);
      img.src = u.foto;
    }
    const info = el("span", { className: "n" }, el("b", { textContent: u.username }), u.nome || "");
    if (u.quando) info.append(el("div", { textContent: `Rilevato il ${u.quando}` }));
    const href = `https://www.instagram.com/${encodeURIComponent(u.username)}/`;
    return el("li", {}, el("a", { href, target: "_blank", rel: "noopener" }, avatar, info));
  }

  function disegna() {
    tabPersi.textContent = `Tolto il follow (${persi.length})`;
    tabNon.textContent = `Non ricambiano (${nonRicambiano.length})`;
    tabPersi.setAttribute("aria-pressed", scheda === "persi");
    tabNon.setAttribute("aria-pressed", scheda === "non");
    if (!pronto) return;

    const dati = scheda === "persi" ? persi : nonRicambiano;
    const n = dati.length;
    titolo.textContent =
      scheda === "persi"
        ? n === 1 ? "1 persona ti ha tolto il follow" : `${n} persone ti hanno tolto il follow`
        : n === 1 ? "1 persona non ricambia il follow" : `${n} persone non ricambiano il follow`;

    const q = cerca.value.trim().toLowerCase();
    const visibili = dati.filter((u) => `${u.username} ${u.nome}`.toLowerCase().includes(q));
    elenco.replaceChildren(...visibili.map(riga));
    if (!visibili.length) {
      const vuoto = q
        ? "Nessun risultato."
        : scheda === "non"
          ? "Tutti quelli che segui ti seguono."
          : primaVolta
            ? "Ho salvato la lista dei tuoi follower. Riesegui lo script tra qualche giorno: chi nel frattempo ti toglie il follow comparirà qui."
            : "Nessuno ti ha tolto il follow dall’ultimo controllo.";
      elenco.append(el("li", { className: "vuoto", textContent: vuoto }));
    }
  }

  function apri(nome) {
    scheda = nome;
    disegna();
  }

  async function api(url) {
    const res = await fetch(url, {
      credentials: "include",
      headers: { "x-ig-app-id": APP_ID, "x-requested-with": "XMLHttpRequest" },
    });
    if (res.status === 429) throw new Error("Instagram ha limitato le richieste. Aspetta qualche ora e riprova.");
    if (!res.ok) throw new Error(`Richiesta rifiutata (codice ${res.status}). Ricarica la pagina e riprova.`);
    try {
      return await res.json();
    } catch {
      throw new Error("Risposta non valida: controlla di aver fatto l’accesso e che Instagram non chieda una verifica.");
    }
  }

  async function lista(userId, tipo, etichetta) {
    const utenti = new Map();
    const cursori = new Set();
    let cursore = "";
    do {
      if (!host.isConnected) throw new Error("Pannello chiuso: controllo fermato.");
      let url = `/api/v1/friendships/${userId}/${tipo}/?count=50`;
      if (tipo === "followers") url += "&search_surface=follow_list_page";
      if (cursore) url += `&max_id=${encodeURIComponent(cursore)}`;
      const dati = await api(url);
      if (!Array.isArray(dati.users)) throw new Error("Instagram ha cambiato il formato dei dati.");
      for (const u of dati.users) {
        utenti.set(String(u.pk ?? u.id), { username: u.username, nome: u.full_name || "", foto: u.profile_pic_url });
      }
      stato.textContent = `Carico ${etichetta}: ${utenti.size}`;
      cursore = dati.next_max_id ? String(dati.next_max_id) : "";
      if (cursori.has(cursore)) break;
      cursori.add(cursore);
      if (cursore) await pausa(1200 + Math.random() * 1500);
    } while (cursore);
    return utenti;
  }

  function memoria() {
    if (window.localStorage) return window.localStorage;
    const iframe = el("iframe", { hidden: true });
    document.body.append(iframe);
    return iframe.contentWindow.localStorage;
  }

  disegna();
  try {
    const userId = document.cookie.match(/(?:^|;\s*)ds_user_id=(\d+)/)?.[1];
    if (!userId) throw new Error("Non risulti connesso: accedi a Instagram e riprova.");

    let attesi = null;
    try {
      attesi = (await api(`/api/v1/users/${userId}/info/`)).user?.follower_count ?? null;
    } catch {
      // Controllo facoltativo
    }
    const seguiti = await lista(userId, "following", "i seguiti");
    await pausa(2000);
    const follower = await lista(userId, "followers", "i follower");
    const incompleta = attesi !== null && attesi - follower.size > Math.max(5, attesi * 0.02);

    const ordina = (a, b) => a.username.localeCompare(b.username);
    nonRicambiano = [...seguiti].filter(([id]) => !follower.has(id)).map(([, u]) => u).sort(ordina);

    const chiave = `ig_follower_${userId}`;
    let archivio = null, prima = null, nota = "";
    try {
      archivio = memoria();
      prima = JSON.parse(archivio.getItem(chiave) || "null");
    } catch {
      archivio = null;
    }

    // Registro cumulativo: resta anche alle esecuzioni successive
    const registro = new Map(prima?.persi ?? []);
    const oggi = new Date().toLocaleDateString("it-IT");
    for (const [id, u] of prima?.utenti ?? []) {
      if (!follower.has(id)) registro.set(id, { username: u.username, nome: u.nome, quando: oggi });
    }
    for (const id of follower.keys()) registro.delete(id);
    persi = [...registro].map(([id, u]) => ({ ...u, foto: seguiti.get(id)?.foto })).reverse();

    try {
      if (!archivio) throw new Error();
      if (!prima || !incompleta) {
        const senzaFoto = [...follower].map(([id, u]) => [id, { username: u.username, nome: u.nome }]);
        archivio.setItem(chiave, JSON.stringify({ data: new Date().toLocaleString("it-IT"), utenti: senzaFoto, persi: [...registro] }));
      }
    } catch {
      nota = " Non riesco a salvare lo storico in questo browser.";
    }

    primaVolta = !prima;
    pronto = true;
    scheda = prima ? "persi" : "non";
    stato.textContent =
      (prima
        ? `Confronto con il ${prima.data}. Può comparire anche chi ha disattivato l’account o ti ha bloccato.`
        : "Primo controllo completato.") +
      (incompleta ? ` Attenzione: ho ricevuto ${follower.size} follower su ${attesi}, verifica i risultati sui profili.` : "") +
      nota;
    disegna();
  } catch (errore) {
    titolo.textContent = "Controllo interrotto";
    stato.textContent = errore.message;
    console.error(errore);
  }
})();
