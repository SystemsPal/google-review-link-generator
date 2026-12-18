# Google Review Link Generator

A free, browser-based tool that helps local businesses create a direct Google review link and a QR code that customers can scan to open the review page.

**Use the tool:** https://systemspal.com/tools/google-review-link-generator

## Features

- Create a direct review link from supported Google review links or a Google Place ID.
- Accept supported Google Maps links through the live hosted version.
- Copy the generated review link.
- Open the link to check that it leads to the intended review page.
- Generate a QR code for the review link.
- Download the QR code as a PNG image.
- Use the interface in a modern desktop or mobile browser.

## How to use

1. Open the [Google Review Link Generator](https://systemspal.com/tools/google-review-link-generator).
2. Paste a supported Google Maps link, Google review link, `g.page` link, or Place ID into the input field.
3. Select **Get Review Link**.
4. Review the generated link and use **Test It** to check the destination.
5. Select **Copy Link** to copy the URL, or download the QR code as a PNG.
6. Share the link or QR code with customers when requesting feedback.

Make sure the generated link points to the correct business before sharing it.

## Run locally

This project is a small static web application. No package manager, build process, or server-side installation is required for the locally supported input formats.

1. Clone or download this repository.
2. Keep `index.html` and `qrcode.min.js` in the same directory.
3. Open `index.html` in a modern web browser.
4. Paste a supported `g.page` review link or Place ID and generate the link and QR code.

The live hosted version supports additional Google Maps URL lookup. That hosted lookup behavior is not guaranteed when running the files independently.

## Project structure

- `index.html` — application markup, styles, and browser-side logic.
- `qrcode.min.js` — QR-code generation library used by the page.
- `LICENSE` — MIT License.

## Technical notes

The application runs in the browser. For supported review links and Place IDs, it creates the direct Google review URL and renders a QR code locally in the page. The QR code can be downloaded as a PNG.

Some Google Maps URLs require additional lookup beyond what can be resolved from the URL itself. Use the hosted version for the complete supported experience.

## Limitations

- The tool creates a link to Google's review flow; it does not submit reviews on behalf of customers.
- Google controls the availability and behavior of its review pages and links.
- A QR code only encodes the generated URL. It does not guarantee that a business will receive a review.
- Always test the destination before distributing a link or printed QR code.

## License

This project is released under the [MIT License](LICENSE).

## About

Built by [SystemsPal](https://systemspal.com), a software company providing AI software for contractors and home service businesses.
