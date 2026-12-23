#!/bin/sh
# Gera tudo: MODULOS, AJUDA e FONTES apontam para fora do repositório (ver LEIAME.md)
cd "$(dirname "$0")/.." && node gerador/gerar.mjs >/dev/null && [ -z "$1" ] && python3 gerador/fontes.py "$FONTES"
