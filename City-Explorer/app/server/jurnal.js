import { pool } from './db.js'

// Ex. 4a – scrie în tabela jurnal câte un rând pentru fiecare cerere terminată
export function jurnal(req, res, next) {
  const inceput = process.hrtime.bigint()
  // calea se reține aici: req.path se schimbă în interiorul unui router
  const cale = req.originalUrl

  // statusul și durata se cunosc abia după ce răspunsul a plecat
  res.on('finish', async () => {
    const durata = Number(process.hrtime.bigint() - inceput) / 1e6

    // o eroare aici nu mai poate deveni răspuns, deci se prinde
    try {
      await pool.query(
        'INSERT INTO jurnal (metoda, cale, status, durata_ms) VALUES (?, ?, ?, ?)',
        [req.method, cale, res.statusCode, Math.round(durata)],
      )
    } catch (err) {
      console.error('Jurnal: nu am putut scrie rândul.', err.message)
    }
  })

  next()
}
