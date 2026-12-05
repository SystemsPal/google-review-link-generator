# Google review link generator

A free tool that turns a Google Maps link into a direct Google review link and a downloadable QR code.

Paste a Google Maps link, a `g.page` link or a Place ID. The tool returns the review link, a copy button, a test link and a QR code as a PNG.

**Use it online:** https://systemspal.com/tools/google-review-link-generator

## Run it yourself

It is a static page. Open `index.html` in a browser. Links of the form `g.page/r/...` and Place IDs work entirely in the page. Looking up a plain Google Maps link calls a small lookup service run by SystemsPal, so that part is only guaranteed on the live tool above.

The QR code is drawn with `qrcode.min.js` (MIT license, Kazuhiko Arase).

## About

Made by [SystemsPal](https://systemspal.com): AI systems for contractors, set up and run for you.

## License

MIT, see `LICENSE`.
