# The libraries' logos

One folder a library: yuga, pora, vitest-report, hidori. igan keeps its own mark (`../logo`, with its
`igan-favicon-48.png` and `igan-apple-touch-icon.png`).

| File | Use |
| --- | --- |
| `logo-cut.svg` | Every site header. A crooked scrap, transparent outside |
| `logo.svg` | The square, for any other place from 20px up. Not in a header |
| `logo-16.svg` | Under 20px: its own drawing on a grid of 16 |
| `logo-bare.svg` | Without the plate, only on the library's own colour, against an edge: it's cut off at its square |
| `favicon.svg` | The browser tab (as `logo-16.svg`) |
| `favicon-48.png` | Where SVG favicons don't work |
| `apple-touch-icon.png` | Phones: the tool is 10% smaller, as iOS rounds the corners |
| `logo-512.png` | Structured data, npm and GitHub pictures |

The sites read these files here: the theme's `Logo.astro` puts `logo-cut.svg` inline, and each site's
`public/` links to the icons.

## Don't

- Put the square (`logo.svg`) in a header.
- Change a colour or add one: they're fixed, the same in light and dark.
- Turn a logo, cut it again in CSS, or give two libraries the same scrap. The header's 4deg turn on
  hover is the one exception.
- Describe the picture in alt text. Beside the name it's decoration; alone it's the library's name.
