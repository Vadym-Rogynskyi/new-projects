# New Projects

A gallery of 50 interactive projects across nine topics. The ten original mechanical exhibits use perspective 3D models. The forty additional labs include waveforms, heatmaps, parametric drawings, node diagrams, color studies, distributions, comparison plots and business scenario charts.

Each new lab has a calculated readout, presets, an automated parameter sweep and a URL that can reopen a selected setting. Business exhibits use illustrative inputs.

## Run locally

Serve the folder with `python3 -m http.server 8000` and open http://localhost:8000. The site has no runtime dependencies.

Edit the lab definitions in `labs.mjs` or mechanism definitions in `models.mjs`, then run `node build.mjs` to regenerate the homepage and individual HTML pages. GitHub Pages serves the root of the main branch.
