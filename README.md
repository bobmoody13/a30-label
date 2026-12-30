# A30 Label

A free label maker for the **Phomemo A30** tape printer (12 mm and 15 mm tape).
No account, no subscription, no ads, no network traffic after the page loads.

Open it in Chrome on Android, connect over Bluetooth, design a label, print.

## What it does

- Text (multi-line, bold, italic, left/centre/right, any size, 90 degree rotation)
- QR codes (any content)
- Code 128 barcodes
- Boxes and lines
- Drag anything anywhere on the label, tap to select and edit
- Auto length, or a fixed length you choose
- Print density 1-4 (the printer remembers it until power off)
- Up to 20 copies per print
- Labels saved in the browser, reload them any time
- Test label button for a quick check

## Rotation

The A30 prints along the tape, so the app draws the label the way you read it and
rotates the raster 90 degrees clockwise before sending. The header always matches the
data: 12 mm tape is 12 bytes per row (96 dots), 15 mm tape is 15 bytes per row (120
dots), and the row count is the label length in dots at 203 dpi (8 dots per mm).

## Protocol

Phomemo A30 / P12 family, Bluetooth LE:

- service `0xff00`, write characteristic `0xff02`, notify `0xff03`
- six response-paced setup packets (`1f 11 ..`), one per notification
- density `1f 11 02 nn` (1 light .. 4 dark)
- header `1b 40 1d 76 30 00 <widthBytes u16le> <rows u16le>`
- raster data, 1 bit per pixel, MSB first, set bit = ink, rows padded to whole bytes
- data in 128 byte writes, 20 ms apart
- feed `1b 64 0d` twice

## Files

- `index.html` - the app shell and styles
- `app.js` - editor, rendering, Bluetooth, print flow
- `wire.js` - the protocol bytes and raster maths (no DOM, unit-testable)
- `qrcode.js` - QR encoder by Kazuhiko Arase (MIT)
- `sw.js`, `manifest.webmanifest` - offline cache and install-to-home-screen

## Credits

- Protocol research: transcriptionstream/phomymo (MIT), soburi/phomemo_p12 (MIT),
  vivier/phomemo-tools (GPL, reference only), OpenTLP hardware table
- QR encoding: qrcode-generator by Kazuhiko Arase (MIT)

Not affiliated with Phomemo. Use it with your own printer.
