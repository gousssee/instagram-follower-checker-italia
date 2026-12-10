# instagram-follower-checker
# Instagram: chi mi ha tolto il follow

Uno script da incollare nella console del browser. Apre un pannello dentro Instagram che mostra:

- **Tolto il follow**: chi ti seguiva a un controllo precedente e ora non ti segue più.
- **Non ricambiano**: chi segui ma non ti segue.

Ogni profilo ha un link, e puoi cercare per nome. Lo script legge soltanto: non toglie follow, non ti chiede la password e non invia dati fuori da Instagram.

## Come si usa

Serve un computer. Lo script non funziona nell'app per telefono.

1. Vai su [www.instagram.com](https://www.instagram.com) e accedi.
2. Apri la console del browser. Su Chrome: `Ctrl+Shift+J` (Windows e Linux) o `Cmd+Option+J` (Mac).
3. Apri il file `instagram-pannello-follower.js` e copia tutto il contenuto.
4. Incollalo nella console e premi Invio. Se il browser blocca l'incolla, scrivi `allow pasting`, premi Invio e incolla di nuovo.
5. Lascia la scheda aperta finché il pannello mostra i risultati. Con molti follower può volerci qualche minuto.

Per chiudere il pannello e fermare il controllo, premi la **×**.

## Il primo avvio

Instagram non fornisce allo script lo storico dei follower. Al primo avvio lo script salva la tua lista attuale, quindi la scheda "Tolto il follow" è vuota. Eseguilo di nuovo dopo qualche giorno per vedere chi se n'è andato.

La data "Rilevato il" indica quando lo script se n'è accorto, non quando è stato tolto il follow.

## Da sapere

- Nella scheda "Tolto il follow" può comparire anche chi ha disattivato l'account o ti ha bloccato.
- Lo storico resta solo nel browser che usi. Se cancelli i dati di Instagram dal browser, lo perdi.
- Se il pannello segnala che ha ricevuto meno follower del previsto, controlla i risultati sui profili.

## Problemi comuni

- **"Instagram ha limitato le richieste"**: aspetta qualche ora prima di riprovare.
- **Errori "Failed to apply filter" in console**: di solito vengono da un blocco annunci, non dallo script. Disattivalo per il sito e ricarica la pagina.
- **Lo script non funziona più**: Instagram potrebbe aver cambiato le sue funzioni interne. Apri una segnalazione nella sezione Issues.

## Avvertenze

Questo progetto non è affiliato a Instagram né a Meta. Usa funzioni interne non ufficiali, e le regole di Instagram vietano l'accesso automatizzato: il tuo account potrebbe subire limitazioni. Usalo con moderazione, a tuo rischio.

Non incollare mai in console codice che non capisci o di cui non ti fidi. Leggi lo script prima di eseguirlo.
