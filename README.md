# Weather App

A small weather lookup with city autocomplete, using the OpenWeather API.

## API key

No API key is stored in this repository.

- **Running locally:** copy `config.example.js` to `config.js` and put your key in it. Git ignores `config.js`.
- **Without `config.js`** (for example on GitHub Pages): the page asks for a key the first time and keeps it in that browser's localStorage.

Any key used by a page that runs in the browser can be seen by its visitors. To keep a shared key private, call OpenWeather from a small server or serverless function instead of from the page.
