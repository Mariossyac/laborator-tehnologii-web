import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

// Ex. 4b – cele mai cerute adrese, grupate după metodă și cale
router.get('/raport', async (req, res) => {
  const metoda = req.query.metoda ?? ''

  let sql = `SELECT metoda, cale, COUNT(*) AS cereri, ROUND(AVG(durata_ms), 1) AS medie_ms
               FROM jurnal`
  const valori = []

  // Ex. 4c – filtrul corectat: valoarea pleacă separat, nu lipită în text
  if (metoda !== '') {
    sql += ' WHERE metoda = ?'
    valori.push(metoda)
  }

  sql += ' GROUP BY metoda, cale ORDER BY cereri DESC LIMIT 10'

  const [randuri] = await pool.query(sql, valori)

  // AVG sosește ca șir (DECIMAL), deci se convertește la număr
  res.json(randuri.map((r) => ({ ...r, cereri: Number(r.cereri), medie_ms: Number(r.medie_ms) })))
})

export default router
