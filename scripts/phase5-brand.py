"""Generate vector lockups with one mark and outlined Montserrat lettering."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

MARK = "M0 38 23 0 46 38H37L23 12 9 38Z M18 31 26 19 28 23 23 31Z"
root = Path(__file__).resolve().parents[1]
font = TTFont(root/"node_modules/@fontsource/montserrat/files/montserrat-latin-500-normal.woff")
glyphs = font.getGlyphSet()
mapping = font.getBestCmap()
mark = f'<path fill="MARK_COLOR" d="{MARK}"/>'
out = root/"public/brand/phase5"
out.mkdir(exist_ok=True,parents=True)
x = 59
lettering = []
for letter in "ALVOREM":
    glyph = glyphs[mapping[ord(letter)]]
    pen = SVGPathPen(glyphs)
    glyph.draw(pen)
    scale = 23/font["head"].unitsPerEm
    lettering.append(f'<path transform="translate({x:.3f},28) scale({scale},-{scale})" d="{pen.getCommands()}"/>')
    x += glyph.width*scale+4.4
for suffix, word in (("dark","#f7f6f2"),("light","#161d26"),("mono-light","#f7f6f2"),("mono-dark","#161d26")):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {x:.1f} 38" role="img" aria-label="ALVOREM">{mark.replace("MARK_COLOR",word if suffix.startswith("mono") else "#bba17d")}<g fill="{word}">{"".join(lettering)}</g></svg>'
    (out/f"wordmark-{suffix}.svg").write_text(svg+"\n")
favicon = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#161d26"/><g transform="translate(9 12)">{mark.replace("MARK_COLOR","#bba17d")}</g></svg>'
(out/"favicon.svg").write_text(favicon+"\n")
(out/"mark.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 46 38">{mark.replace("MARK_COLOR","#bba17d")}</svg>\n')
