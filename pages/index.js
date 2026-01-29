import { useState } from 'react'
import data from '../data/pokemons.json'

export default function Home(){
  const [q, setQ] = useState('')
  const filtered = data.filter(p => (p.name + ' ' + p.type.join(' ') + ' ' + (p.description||'')).toLowerCase().includes(q.toLowerCase()))
  return (
    <main className="container">
      <h1>Pokedex</h1>
      <input placeholder="Search Pokemon..." value={q} onChange={e=> setQ(e.target.value)} />
      <div className="grid">
        {filtered.map(p => (
          <div className="card" key={p.id}>
            <img src={p.image} alt={p.name} />
            <h3>{p.name} #{p.id}</h3>
            <p>{p.type.join(', ')}</p>
            <div className="desc">{p.description}</div>
            <ul>
              <li>Height: {p.height}</li>
              <li>Weight: {p.weight}</li>
            </ul>
          </div>
        ))}
      </div>
    </main>
  )
}
