import sys, fitz
doc = fitz.open(sys.argv[1])
print("páginas:", len(doc), "| outline:", len(doc.get_toc()))
for p in sys.argv[2:]:
    n = int(p); pix = doc[n-1].get_pixmap(dpi=70)
    pix.save(f"out/prev/p{n:03d}.png")
