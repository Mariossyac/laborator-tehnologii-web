## AI Log — Laboratorul 5

* **Unelte folosite:** Claude Code
* **Scopul utilizării:** Implementarea etapei 5 (backend cu Express și MariaDB, în locul lui `json-server`) după instrucțiunile din PDF și completarea Fișei de laborator nr. 5 cu măsurători făcute pe aplicația pornită.
* **Interacțiuni principale:**
  1. **Baza de date:** `server/schema.sql` și `server/docker-compose.yml` (MariaDB 11 în container). Portul 3306 era ocupat de alt container, deci s-a folosit `3307:3306` și `DB_PORT=3307` în `.env`, ca în secțiunea „Probleme frecvente”.
  2. **Serverul (Ex. 1–3):** `db.js` cu pool din variabilele de mediu; `index.js` cu `cors()`, `express.json()`, `GET /api/destinatii` (conversiile `String(id)` și `Boolean(vizitat)`), ruta de ecou, `POST` cu validare pe server (201 / 400), `PATCH` cu 404 la `affectedRows === 0`, routerul `/api/statistici`.
  3. **Interfața:** `src/api/destinatii.js` trecut pe varianta fără paginare, cu `API_URL` la `localhost:3000/api`; `App.jsx` fără paginare; `PanouStatistici.jsx` și `src/api/statistici.js` scrise după anexa A, pentru că arhiva lucrării nu era disponibilă.
  4. **Jurnalul (Ex. 4):** middleware-ul `jurnal.js` (`res.on('finish')`, `req.originalUrl` reținut înainte de `next()`, `try/catch`), raportul `GET /api/jurnal/raport` cu `ROUND(AVG(...), 1)` convertit la număr; filtrul scris întâi lipit în SQL pentru măsurătoarea de SQL injection (`GET' OR '1'='1`, `O'Brien`), apoi corectat cu `?`; `app.use(jurnal)` mutat înaintea lui `cors()`, ca să fie înregistrate și cererile `OPTIONS`.
  5. **Planul de execuție (Ex. 5):** ruta `GET /api/destinatii/caut`, 200 000 de rânduri generate, `EXPLAIN` și durata înainte și după `CREATE INDEX idx_oras` (ALL / 200006 rânduri → ref / 1 rând; 71,5 ms → 6,1 ms), apoi ștergerea rândurilor generate.
  6. **Fișa:** valorile au fost măsurate cu curl, cu DataGrip/MariaDB și cu un Chrome controlat prin DevTools Protocol (Network, Console). Capturile de ecran au fost făcute manual.
