#!/bin/zsh
cd -- "${0:A:h}"
exec python3 source/preview.py --open
