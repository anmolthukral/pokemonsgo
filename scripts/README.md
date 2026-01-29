Puppeteer scraper notes

If the site updates and the selectors used in `scrape_pokedex.js` no longer match, open the URL in a browser, inspect the DOM for the card/list selectors, and update the querySelector calls accordingly.

The scraper writes two files:

- `data/pokemons.json` — as a JSON array of objects
- `pokemons.xlsx` — Excel workbook with a single sheet `pokemons`

If you encounter login or AJAX loading, you may need to add navigation steps to ensure the content is present before scraping.
