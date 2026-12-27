#!/usr/bin/env bash
# Builds the web images in img/ from the originals in assets/ and home/assets/.
# Each work gets <name>-s.webp (grid) and <name>.webp (viewer).
# Needs cwebp, ffmpeg, rsvg-convert, and node. Run from the repo root: bash scripts/build-images.sh
set -euo pipefail
mkdir -p img/work

work() { # name source [crop: "x y w h"]
  local crop=(); [ -n "${3:-}" ] && crop=(-crop $3)
  cwebp -quiet -q 78 ${crop[@]+"${crop[@]}"} -resize 960 0 "$2" -o "img/work/$1-s.webp"
  cwebp -quiet -q 84 ${crop[@]+"${crop[@]}"} "$2" -o "img/work/$1.webp"
}

film() { # name source start
  ffmpeg -v error -y -ss "$3" -i "$2" -an -vf "fps=15,scale=1280:-2" \
    -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart "img/work/$1.mp4"
  ffmpeg -v error -y -i "img/work/$1.mp4" -frames:v 1 "img/work/$1.png"
  cwebp -quiet -q 80 "img/work/$1.png" -o "img/work/$1.webp"
  rm "img/work/$1.png"
}

for n in decoskin jessyca fecmt manual santa bad bblend-cap bblend-maquinas ffwd \
         spdwd store stars spotz chat bdd instaxmmrs zinetrip prodlab wogofilmes \
         benditocheiroart lar-home-decor deco central bvl-store; do
  work "$n" "assets/$n.png"
done

work petala        home/assets/petala.png
work kibon         home/assets/kibon.jpg
work saraiva       home/assets/saraiva-under.jpg
work absolut       home/assets/absolut.jpg
work barber        home/assets/barber-home.png
work kibon-clock   home/assets/kibon-clock.png "0 80 2560 1440"
work ney           home/assets/ney.png         "0 80 2560 1440"
work car           home/assets/car.png         "0 46 1440 808"

ffmpeg -v error -y -i home/assets/ubertriiiiii.gif -frames:v 1 img/uber.png
cwebp -quiet -q 90 img/uber.png -o img/work/uber.webp; rm img/uber.png

film bdd-app     assets/bdd.gif        0
film scheduleme  assets/scheduleme.gif 0
film easycontrol assets/dashboard.gif  11
film bidaot      assets/tibia.gif      0

# Share image: the landscape from scripts/vista.js with the mark on top
tmp=$(mktemp -d)
node scripts/share-image.mjs > "$tmp/land.ppm"
rsvg-convert -w 520 img/bvl.svg -o "$tmp/mark.png"
ffmpeg -v error -y -i "$tmp/land.ppm" -i "$tmp/mark.png" \
  -filter_complex "[0]scale=1200:630:flags=neighbor[a];[a][1]overlay=70:70" -frames:v 1 -update 1 -q:v 2 img/og.jpg
rm -r "$tmp"
