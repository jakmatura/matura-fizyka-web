#!/bin/bash
# Uruchamia aplikację (podwójne kliknięcie w Finderze). Za pierwszym razem instaluje zależności.
set -e
cd "$(dirname "$0")"
if ! .venv/bin/python -c "import streamlit" 2>/dev/null; then
  if command -v uv >/dev/null; then
    uv venv --allow-existing --python 3.12 .venv
    uv pip install --python .venv/bin/python --only-binary :all: -r requirements.txt
  else
    python3 -m venv .venv
    .venv/bin/python -m pip install --only-binary :all: -r requirements.txt
  fi
fi
exec .venv/bin/python -m streamlit run app.py
