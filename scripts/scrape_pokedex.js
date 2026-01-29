const puppeteer = require('puppeteer');
const XLSX = require('xlsx');
const fs = require('fs');

// This script scrapes the Pokédex page and writes pokemons.xlsx
// Note: Scraping that site may require handling dynamic loads and rate limits.

async function scrape(){
  const url = 'https://in.portal-pokemon.com/play/pokedex?utm_source=chatgpt.com';
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle2' });

  // Wait for pokemon list items to load - selector may need tuning
  await page.waitForSelector('.pokedex-list, .pokedex-card, .pokedex__list');

  // Extract basic items (this is heuristic — may need to be adapted to the site's structure)
  const pokemons = await page.evaluate(() => {
    const out = [];
    // Try multiple selectors to find cards
    const cards = document.querySelectorAll('.pokedex-card, .pokedex__list-item, .pokedex__list li');
    cards.forEach((card, idx) => {
      try{
        const idEl = card.querySelector('.pokedex-card__id, .pokedex-id, .number');
        const id = idEl ? idEl.textContent.replace(/[^0-9]/g,'').trim() : (idx+1).toString();
        const nameEl = card.querySelector('.pokedex-card__name, .name, .pokedex-name');
        const name = nameEl ? nameEl.textContent.trim() : ('Pokemon '+id);
        const imgEl = card.querySelector('img');
        const image = imgEl ? imgEl.src : '';
        const typeEls = card.querySelectorAll('.type, .pokedex-type');
        const types = typeEls.length ? Array.from(typeEls).map(t => t.textContent.trim()) : [];
        const descEl = card.querySelector('.description, .pokedex-card__description, .pokedex-text');
        const description = descEl ? descEl.textContent.trim() : '';
        out.push({ id, name, image, type: types, description });
      }catch(e){/* ignore per-card errors */}
    });
    return out;
  });

  // If we have no cards, try a fallback: click into list view or fetch via API (omitted)
  if (!pokemons || pokemons.length === 0){
    console.error('No pokemon cards found - site structure may differ');
    await browser.close();
    process.exit(1);
  }

  // Write JSON copy
  fs.writeFileSync('data/pokemons.json', JSON.stringify(pokemons, null, 2));

  // Write Excel
  const ws = XLSX.utils.json_to_sheet(pokemons);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'pokemons');
  XLSX.writeFile(wb, 'pokemons.xlsx');

  console.log(`Wrote ${pokemons.length} pokemons to data/pokemons.json and pokemons.xlsx`);
  await browser.close();
}

scrape().catch(err => { console.error(err); process.exit(1); });
