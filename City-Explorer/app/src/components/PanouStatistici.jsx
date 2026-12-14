import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

// Lab 5 – cifrele sunt calculate în SQL, la ruta /api/statistici
export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [statistici, setStatistici] = useState(null)
  const [eroare, setEroare] = useState(null)

  // o cerere la fiecare tastare în cele două câmpuri
  useEffect(() => {
    async function incarca() {
      try {
        const date = await getStatistici(prag, tara.trim())
        setStatistici(date)
        setEroare(null)
      } catch (err) {
        setEroare(err.message)
      }
    }

    incarca()
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <label>
        Cel puțin{' '}
        <input
          type="number"
          value={prag}
          onChange={(event) => setPrag(event.target.value)}
        />{' '}
        zile
      </label>{' '}
      <label>
        Țara{' '}
        <input
          type="text"
          placeholder="toate"
          value={tara}
          onChange={(event) => setTara(event.target.value)}
        />
      </label>

      {eroare && <p className="stare eroare">Statistici indisponibile: {eroare}</p>}

      {!eroare && statistici && (
        <ul>
          <li>Destinații: {statistici.destinatii}</li>
          <li>Total zile: {statistici.zile}</li>
          <li>Media: {statistici.medie} zile</li>
        </ul>
      )}
    </section>
  )
}
