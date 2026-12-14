import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import statistici from './rute/statistici.js'
import rutaJurnal from './rute/jurnal.js'
import { jurnal } from './jurnal.js'

const app = express()

// Fișă, pregătire – tipărește fiecare cerere primită
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

// Ex. 4d – jurnalul stă înaintea lui cors(): cors() răspunde singur la OPTIONS
// (preflight) cu 204 și nu mai apelează next(), deci după el OPTIONS nu ar fi înregistrat
app.use(jurnal)
app.use(cors()) // permite paginii să folosească răspunsul
app.use(express.json()) // citește corpul cererilor POST și PATCH

// Ex. 1b – toate destinațiile, cu id ca șir și vizitat ca valoare logică
app.get('/api/destinatii', async (req, res) => {
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
  )

  res.json(randuri.map((d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })))
})

// Ex. 5a – căutare exactă după oraș, cu parametru
// (scrisă înaintea oricărei rute /api/destinatii/:id, ca „caut” să nu fie luat drept id)
app.get('/api/destinatii/caut', async (req, res) => {
  const oras = req.query.oras ?? ''

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
    [oras],
  )

  res.json(randuri.map((d) => ({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })))
})

// Ex. 2 – adăugarea unei destinații, cu validare pe server
app.post('/api/destinatii', async (req, res) => {
  const { oras, tara, zile } = req.body

  // Ex. 2a – oras și tara obligatorii, zile întreg între 1 și 30 (nu șir)
  if (
    typeof oras !== 'string' || oras.trim() === '' ||
    typeof tara !== 'string' || tara.trim() === '' ||
    !Number.isInteger(zile) || zile < 1 || zile > 30
  ) {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  // Ex. 2b – patru semne de întrebare, vizitat pornește fals
  const [rezultat] = await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
    [oras.trim(), tara.trim(), zile, false],
  )

  // Ex. 2c – 201 și obiectul complet, cu id-ul generat de bază
  res.status(201).json({
    id: String(rezultat.insertId),
    oras: oras.trim(),
    tara: tara.trim(),
    zile,
    vizitat: false,
  })
})

// Ex. 3a – marcarea ca vizitat; 404 dacă id-ul nu există
app.patch('/api/destinatii/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { vizitat } = req.body

  if (typeof vizitat !== 'boolean') {
    return res.status(400).json({ eroare: 'Câmpul vizitat trebuie să fie true sau false.' })
  }

  const [rezultat] = await pool.query(
    'UPDATE destinatii SET vizitat = ? WHERE id = ?',
    [vizitat, id],
  )

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
    [id],
  )
  const d = randuri[0]

  res.json({ ...d, id: String(d.id), vizitat: Boolean(d.vizitat) })
})

// Ex. 3c – panoul de statistici, router montat sub /api/statistici
app.use('/api/statistici', statistici)

// Ex. 4b – raportul jurnalului
app.use('/api/jurnal', rutaJurnal)

// Ex. 1c – ruta temporară de ecou, pentru punctul 1 al fișei
app.all('/api/ecou/:id', (req, res) => {
  res.json({ params: req.params, query: req.query, body: req.body })
})

const PORT = Number(process.env.PORT) || 3000

app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`)
})
