import sys, pymupdf
d = pymupdf.open(sys.argv[1])
for q in sys.argv[2:]:
    hits = [i+1 for i in range(len(d)) if q.lower() in d[i].get_text().lower()]
    print(q, "->", hits[:8])
