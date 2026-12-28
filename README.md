```shell

██████╗░██╗░░░██╗███████╗███╗░░██╗░█████╗░  ██╗░░░██╗██╗░██████╗████████╗░█████╗░
██╔══██╗██║░░░██║██╔════╝████╗░██║██╔══██╗  ██║░░░██║██║██╔════╝╚══██╔══╝██╔══██╗
██████╦╝██║░░░██║█████╗░░██╔██╗██║███████║  ╚██╗░██╔╝██║╚█████╗░░░░██║░░░███████║
██╔══██╗██║░░░██║██╔══╝░░██║╚████║██╔══██║  ░╚████╔╝░██║░╚═══██╗░░░██║░░░██╔══██║
██████╦╝╚██████╔╝███████╗██║░╚███║██║░░██║  ░░╚██╔╝░░██║██████╔╝░░░██║░░░██║░░██║
╚═════╝░░╚═════╝░╚══════╝╚═╝░░╚══╝╚═╝░░╚═╝  ░░░╚═╝░░░╚═╝╚═════╝░░░░╚═╝░░░╚═╝░░╚═╝

██╗░░░░░░█████╗░██████╗░░░░  ██╗███╗░░██╗░█████╗░  
██║░░░░░██╔══██╗██╔══██╗░░░  ██║████╗░██║██╔══██╗  
██║░░░░░███████║██████╦╝░░░  ██║██╔██╗██║██║░░╚═╝  
██║░░░░░██╔══██║██╔══██╗██╗  ██║██║╚████║██║░░██╗  
███████╗██║░░██║██████╦╝╚█║  ██║██║░╚███║╚█████╔╝  
╚══════╝╚═╝░░╚═╝╚═════╝░░╚╝  ╚═╝╚═╝░░╚══╝░╚════╝░  

```

[![Netlify Status](https://api.netlify.com/api/v1/badges/69b89e9d-254f-41c2-8fe8-70817073b496/deploy-status)](https://app.netlify.com/sites/buenavistalab/deploys)


## Site

Static HTML, no build step. Netlify serves the repo root, so the home page is `index.html`, open at https://buenavistalab.com/.

- `index.html`, `css/site.css`, `scripts/site.js`: the home page, dark only
- `scripts/vista.js`: the living bitmap, a landscape with a hollow sun, also shown inside the big mark in the footer
- `scripts/palette.js`: draws new colours for the bitmap, the buttons, and the accents on every page load
- `scripts/fluid.js`: the small fluid that lets mouse and touch stir the bitmap; a click or tap splashes
- `img/bvl.svg`: the striped BVL mark, drawn for the LabPad project
- `img/`: web images, made from the originals in `assets/` and `home/assets/` by `bash scripts/build-images.sh` (needs `cwebp`, `ffmpeg`, `rsvg-convert`, and `node`)
- `art/`, `utils/`: experiments and tools
- `netlify.toml`: sends the old `/home/` and `/softwares/` addresses to the home page

To add a work, put the original in `assets/`, add its name to `scripts/build-images.sh`, run it, and copy a `<figure>` in `index.html`. The wall has four columns, so keep the total number of cells a multiple of four. Update the two counts of 37.
