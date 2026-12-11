#!/bin/bash
# Run from this folder with a C++17 compiler and FFmpeg with libx264.
set -euo pipefail
compiler=${CXX:-clang++}
encoder=${FFMPEG:-ffmpeg}
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
"$compiler" -std=c++17 -ffast-math -O3 film.cpp -o "$scratch/film"
render() {
    local width=$1 height=$2 name=$3 rate=$4
    "$scratch/film" "$width" "$height" 48 0 384 |
        "$encoder" -hide_banner -loglevel error -f rawvideo -pix_fmt rgb24 -s "${width}x${height}" -r 48 -i - \
        -an -c:v libx264 -threads 3 -preset fast -crf 18 -maxrate "${rate}k" -bufsize "$((rate*2))k" \
        -g 48 -pix_fmt yuv420p -movflags +faststart -y "$scratch/$name.mp4"
    "$encoder" -hide_banner -loglevel error -i "$scratch/$name.mp4" -frames:v 1 -q:v 2 -y "$scratch/$name.jpg"
    mv "$scratch/$name.mp4" "$scratch/$name.jpg" ../../assets/
}
render 1600 900 resonance 5600 &
wide=$!
render 720 1520 resonance-portrait 3100
wait "$wide"
