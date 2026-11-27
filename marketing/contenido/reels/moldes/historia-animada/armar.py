"""Arma los tiempos del molde "historia animada" de VivoMenu a partir de la voz.

Uso (desde la carpeta del reel):
    npx hyperframes transcribe voz.mp3 --model small --language es
    python armar.py voz.mp3

Lee:
  - guion.txt: el texto de la voz, un párrafo por tramo. El tramo N es la escena compositions/tNN.html.
  - subtitulos.txt (lo escribe la skill del paquete): los mismos párrafos, con los cortes de los
    subtítulos marcados. Reglas (las de Gastón, 2026-11-27):
      |          corta un bloque. Cada bloque tiene de 3 a 5 palabras (1 o 2 renglones).
      [ … ]      palabras que NO van en el subtítulo porque ya las muestra un gráfico (una hora o un
                 número en cifras, una palabra escrita en un sello, una burbuja o una caja).
      {logo}     la palabra se reemplaza por el logo de VivoMenu (cada vez que la voz dice VivoMenu).
    Si no está, los bloques se arman solos de 3 a 5 palabras, cortando en la puntuación.
  - transcript.json: lo que escribió `hyperframes transcribe`.
  - claves.txt: palabras que van en ember (una por bloque como máximo).
  - crema.txt (opcional): los números de los tramos con fondo crema, separados por espacios; ahí los
    subtítulos pasan a tinta con contorno crema.

Escribe:
  - index.html: un host por tramo (t01…), el cierre fijo (`cierre.html`, 2,6 s), el logo chico de
    arriba (`marca.html`, hasta el cierre), el audio y el largo total.
  - compositions/subtitulos.html: los bloques, que se van completando palabra por palabra con la voz
    y quedan hasta el bloque siguiente.
  - tiempos.json: el comienzo de cada tramo y de cada palabra (de ahí salen los gatillos de cada escena).

El texto de los subtítulos sale del guion, no de la transcripción; los tiempos, de la transcripción.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import unicodedata
from difflib import SequenceMatcher
from pathlib import Path

AQUI = Path(__file__).parent
CIERRE = 2.6


def norm(w: str) -> str:
    w = unicodedata.normalize("NFKD", w.lower())
    return "".join(c for c in w if c.isalnum())


def palabras_transcripcion(path: Path) -> list[dict]:
    data = json.loads(path.read_text(encoding="utf-8", errors="replace"))
    if isinstance(data, list):
        return [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in data]
    words: list[dict] = []
    for seg in data["transcription"]:
        for tok in seg["tokens"]:
            text = tok["text"]
            if text.startswith("[_") or not text.strip():
                continue
            start, end = tok["offsets"]["from"] / 1000, tok["offsets"]["to"] / 1000
            if text.startswith(" ") or not words:
                words.append({"text": text.strip(), "start": start, "end": end})
            else:
                words[-1]["text"] += text
                words[-1]["end"] = end
    return [w for w in words if norm(w["text"])]


def alinear(guion: list[str], trans: list[dict]) -> list[tuple[float, float]]:
    a = [norm(w) for w in guion]
    b = [norm(w["text"]) for w in trans]
    n, m = len(a), len(b)
    inf = float("inf")
    cost = [[inf] * (m + 1) for _ in range(n + 1)]
    back = [[None] * (m + 1) for _ in range(n + 1)]
    cost[0][0] = 0
    for i in range(n + 1):
        for j in range(m + 1):
            c = cost[i][j]
            if c == inf:
                continue
            if i < n and j < m:
                sim = SequenceMatcher(None, a[i], b[j]).ratio()
                step = 0 if sim >= 0.75 else (0.6 if sim >= 0.5 else 1.4)
                if c + step < cost[i + 1][j + 1]:
                    cost[i + 1][j + 1] = c + step
                    back[i + 1][j + 1] = (i, j, "m" if sim >= 0.5 else "x")
            if i < n and c + 1 < cost[i + 1][j]:
                cost[i + 1][j] = c + 1
                back[i + 1][j] = (i, j, "g")
            if j < m and c + 1 < cost[i][j + 1]:
                cost[i][j + 1] = c + 1
                back[i][j + 1] = (i, j, "t")
    pares: dict[int, int] = {}
    i, j = n, m
    while (i, j) != (0, 0):
        pi, pj, kind = back[i][j]
        if kind in ("m", "x"):
            pares[pi] = pj
        i, j = pi, pj
    t: list = [(trans[pares[k]]["start"], trans[pares[k]]["end"]) if k in pares else None for k in range(n)]
    k = 0
    while k < n:
        if t[k] is not None:
            k += 1
            continue
        s = k
        while k < n and t[k] is None:
            k += 1
        prev_end = t[s - 1][1] if s > 0 else 0.0
        next_start = t[k][0] if k < n else prev_end + 0.4 * (k - s)
        paso = (next_start - prev_end) / (k - s)
        for q in range(s, k):
            t[q] = (prev_end + paso * (q - s), prev_end + paso * (q - s + 1))
    return t


def duracion_audio(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def bloques_auto(parrafo: str) -> str:
    """Sin subtitulos.txt: bloques de 3 a 5 palabras, cortando en la puntuación, sin dejar sueltas."""
    ws = parrafo.split()
    out, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        resto = len(ws) - i - 1
        corta = len(cur) >= 5 or (len(cur) >= 3 and re.search(r"[.,;:?!…]$", w) is not None)
        if corta and resto not in (1, 2):
            out.append(" ".join(cur))
            cur = []
    if cur:
        out.append(" ".join(cur))
    return " | ".join(out)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    audio = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI / "voz.mp3"
    parr = lambda txt: [p.strip() for p in re.split(r"\n\s*\n", txt.strip()) if p.strip()]
    tramos = parr((AQUI / "guion.txt").read_text(encoding="utf-8"))
    sub_path = AQUI / "subtitulos.txt"
    specs = parr(sub_path.read_text(encoding="utf-8")) if sub_path.exists() else [bloques_auto(p) for p in tramos]
    if len(specs) != len(tramos):
        sys.exit(f"subtitulos.txt tiene {len(specs)} párrafos y guion.txt {len(tramos)}: tienen que ser los mismos")
    claves_p = AQUI / "claves.txt"
    claves = {norm(w) for w in claves_p.read_text(encoding="utf-8").split()} if claves_p.exists() else set()
    crema_p = AQUI / "crema.txt"
    crema = {int(x) for x in crema_p.read_text(encoding="utf-8").split()} if crema_p.exists() else set()

    raw = [(w, ti) for ti, p in enumerate(tramos) for w in p.split()]
    tiempos = alinear([w for w, _ in raw], palabras_transcripcion(AQUI / "transcript.json"))
    voz = round(duracion_audio(audio), 2)
    fin_voz = round(voz + 0.6, 2)
    total = round(fin_voz + CIERRE, 2)
    tokens = [{"raw": w, "tramo": ti, "start": round(s, 3), "end": round(e, 3)} for (w, ti), (s, e) in zip(raw, tiempos)]
    inicios = [0.0 if ti == 0 else round(max(next(t for t in tokens if t["tramo"] == ti)["start"] - 0.15, 0), 2)
               for ti in range(len(tramos))]
    fines = inicios[1:] + [fin_voz]

    # index.html: hosts de los tramos, cierre, marca, audio y largo total.
    index = (AQUI / "index.html").read_text(encoding="utf-8")
    index = re.sub(r'\n\s*<div id="(t\d\d|cierre|marca)"[^\n]*</div>', "", index)
    host = lambda i, src, s, d, tr=1: (f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{src}.html" '
                                       f'data-start="{s}" data-duration="{d}" data-track-index="{tr}" data-track-kind="graphics" data-width="1080" data-height="1920"></div>')
    hosts = [host(f"t{ti + 1:02d}", f"t{ti + 1:02d}", s, round(f - s, 2)) for ti, (s, f) in enumerate(zip(inicios, fines))]
    hosts.append(host("cierre", "cierre", fin_voz, CIERRE))
    hosts.append(host("marca", "marca", 0, fin_voz, 9))
    index = index.replace('<div id="fondo"></div>', '<div id="fondo"></div>\n' + "\n".join(hosts), 1)
    index = re.sub(r'(id="root"[^>]*?data-duration=")[^"]*(")', rf"\g<1>{total}\2", index, flags=re.S)
    index = re.sub(r'(id="subtitulos"[^>]*?data-duration=")[^"]*(")', rf"\g<1>{total}\2", index, flags=re.S)
    index = re.sub(r'(<audio\s+id="voz"[^>]*?src=")[^"]*(")', rf"\g<1>{audio.name}\2", index, flags=re.S)
    index = re.sub(r'(<audio\s+id="voz"[^>]*?data-duration=")[^"]*(")', rf"\g<1>{voz}\2", index, flags=re.S)
    (AQUI / "index.html").write_text(index, encoding="utf-8")

    # Bloques de subtítulos.
    bloques = []
    for ti, spec in enumerate(specs):
        toks = [t for t in tokens if t["tramo"] == ti]
        k, skip, cur = 0, False, []
        for s in spec.split():
            if s == "|":
                if cur:
                    bloques.append(cur)
                cur = []
                continue
            if s.startswith("["):
                skip = True
            if k >= len(toks):
                sys.exit(f"tramo {ti + 1}: subtitulos.txt tiene más palabras que guion.txt")
            cur.append({"t": toks[k], "show": not skip, "logo": "{logo}" in s, "tramo": ti})
            k += 1
            if s.endswith("]"):
                skip = False
        if cur:
            bloques.append(cur)
        if k != len(toks):
            sys.exit(f"tramo {ti + 1}: subtitulos.txt tiene {k} palabras y guion.txt {len(toks)}")
    plano = [w for b in bloques for w in b]
    vis = [b for b in bloques if any(w["show"] for w in b)]
    html, js = [], []
    for bi, b in enumerate(vis):
        gid = f"sub-g{bi}"
        shown = [w for w in b if w["show"]]
        spans, usada = [], False
        for wi, w in enumerate(shown):
            if w["logo"]:
                spans.append(f'<span id="{gid}-w{wi}" class="w logo"><img src="assets/logo-vivomenu.png" alt="VivoMenu" /></span>')
                continue
            limpio = re.sub(r"^[¿¡\"'«]+|[\"'».,;:!…]+$", "", w["t"]["raw"]).replace("...", "").rstrip(".")
            es = (not usada) and norm(limpio) in claves
            usada = usada or es
            spans.append(f'<span id="{gid}-w{wi}" class="w{" clave" if es else ""}">{limpio.upper()}</span>')
        html.append(f'      <div id="{gid}" class="grupo">{" ".join(spans)}</div>')
        ti = b[0]["tramo"]
        start = max(shown[0]["t"]["start"] - 0.08, 0.05)
        fin = fines[ti] - 0.03
        if bi + 1 < len(vis):
            fin = min(fin, [w for w in vis[bi + 1] if w["show"]][0]["t"]["start"] - 0.04)
        despues = plano[plano.index(shown[-1]) + 1:]
        if despues and not despues[0]["show"] and despues[0]["tramo"] == ti:
            fin = min(fin, despues[0]["t"]["start"] + 0.15)
        js.append(f'    tl.set("#{gid}", {{ opacity: 1, visibility: "visible" }}, {start:.3f});')
        for wi, w in enumerate(shown):
            js.append(f'    tl.fromTo("#{gid}-w{wi}", {{ scale: 0.8, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.16, ease: "back.out(2.5)" }}, {max(w["t"]["start"] - 0.03, start):.3f});')
        js.append(f'    tl.set("#{gid}", {{ opacity: 0, visibility: "hidden" }}, {fin:.3f});')
        if len(shown) < 3 and not any(w["logo"] for w in shown):
            print(f"  ojo: bloque de {len(shown)} palabra(s) en el tramo {ti + 1}: {' '.join(w['t']['raw'] for w in shown)}")
    for n in sorted(crema):
        js.append(f'    tl.set(".grupo", CREMA, {inicios[n - 1]}); tl.set(".grupo", NOCHE, {fines[n - 1]});')

    plantilla = (AQUI / "compositions" / "subtitulos.plantilla.html").read_text(encoding="utf-8")
    plantilla = plantilla.replace("<!-- GRUPOS -->", "\n".join(html)).replace("// TIEMPOS", "\n".join(js))
    (AQUI / "compositions" / "subtitulos.html").write_text(plantilla, encoding="utf-8")
    (AQUI / "tiempos.json").write_text(json.dumps({"total": total, "tramos": inicios, "palabras": tokens}, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"{len(tramos)} tramos, {len(tokens)} palabras, {len(vis)} bloques de subtítulos, {total} s (cierre en {fin_voz})")
    for ti, (s, f) in enumerate(zip(inicios, fines)):
        print(f"  t{ti + 1:02d}  {s:6.2f} -> {f:6.2f}  ({f - s:.2f} s)  {tramos[ti][:50]}")


if __name__ == "__main__":
    main()
