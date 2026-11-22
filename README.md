# southdv.crm — Gestionale Lead & Outbound Pipeline Salerno

Gestionale commerciale e pipeline di acquisizione clienti iperlocale sviluppato per **[southdv.studio](https://southdvstudio.eu)**.

Questo gestionale è nato specificamente per organizzare e velocizzare il processo di outreach verso le attività commerciali e gli studi di Salerno identificati durante la sessione di qualificazione lead (**"digital marketing skills search"**), che presentano **Zero Sito Web Proprietario** (o solo profilo Instagram/Facebook, o aggregatori terzi tipo TheFork / MioDottore).

---

## 🚀 Caratteristiche Principali

### 1. Master Database dei 17 Lead Iniziali di Salerno
Tutte le 17 aziende individuate nella sessione sono già pre-caricate con dati accurati:
- **Ristorazione, Pizzerie & Food:** *Carminuccio a Mariconda, Hostaria il Brigante, Ristorante Cicirinella, Osteria dei Mercanti, Donna Margherita, La Pizza di Aniello Mansi, Ristorante Il Gozzo*
- **Fotografi & Wedding:** *Christian D'Ambrosio Photographers, Foto Attualità (Matteo Maresca), Gianluca Esposito Photography*
- **Barber & Beauty:** *Morfuco Barber Shop, Iris Estetica e Benessere, Beauty Image*
- **Salute & Fisioterapia:** *Sport & Rehab Fisioterapia, Dott. Venanzio Signorino*
- **Fitness & CrossFit:** *CrossFit Salerno, WarmUp CrossFit*

### 2. Funzionalità Gestionali
- **Doppia Vista:**
  - **Kanban Board:** Colonne dinamiche per fase (`Da Contattare`, `Contattato / Pitch`, `Risposto / Caldo`, `Bozza Inviata`, `Chiuso / Won`, `Perso / Rifiutato`).
  - **Tabella Dettagliata:** Ricerca rapida full-text (nome, via, zona, note), filtri per settore/nicchia, tipo presenza online e stato pipeline.
- **1-Click WhatsApp con Pitch Personalizzato:**
  - Un pulsante WhatsApp dedicato che genera istantaneamente il link `https://wa.me/39...` con il messaggio su misura già interpolato per quella specifica nicchia (Ristorazione con menu QR, Barber con listino e prenota taglio, Fisioterapia con autorevolezza e zero intermediari, CrossFit con orari WOD e prova gratuita).
- **Tracker Obiettivo Giornaliero (4 contatti al giorno):**
  - Contatore interattivo con barra di progresso e pulsante `+1 Contattato` per monitorare il target giornaliero raccomandato nel piano marketing.
- **Scheda Attività Completa (Drawer):**
  - Modifica rapida di stato, priorità, piano consigliato (*Vetrina Ready 599€*, *Vetrina Smart 59€/mo*, *Business Pro 999€*), valore stimato e URL della bozza creata (`demo-cliente.southdvstudio.eu`).
  - Diario storico dei contatti (canale, esito, data e note delle chiamate/messaggi).
- **Hub Script & Template di Vendita:**
  - Visualizzatore rapido di tutti i template approvati per WhatsApp, Email formali per studi/B&B, DM Instagram, follow-up a 3 giorni e risposta all'obiezione *"Quanto costa?"*.
- **Backup, Esportazione & Ripristino:**
  - Esportazione in un click in **CSV (formato Excel)** e **JSON**.
  - Importazione backup JSON.
  - Pulsante di ripristino immediato dei 17 lead originali.

---

## 🛠️ Stack Tecnologico & Design

- **Next.js 15 (App Router)** & **React 19**
- **TypeScript**
- **Tailwind CSS** con design coerente a `southdv.studio` (Neo-dark aesthetic `#090a0c`, brand blue `#1c9cf0`, card `#121417`, bordi neo-brutalist)
- **Lucide Icons**
- **LocalStorage nativo + Supabase Cloud ready** (`.env.local` configurato con il database di `southdv.studio`)

---

## 💻 Come Avviare il Progetto

```bash
# Entra nella cartella del progetto
cd "d:\DEV\WRK\G southdv"

# Avvia il server di sviluppo sulla porta 3001 (così southdv.studio può girare in contemporanea sulla 3000)
npm run dev
```

Apri nel browser:
👉 **http://localhost:3001**
