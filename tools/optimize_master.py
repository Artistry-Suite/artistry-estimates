import pikepdf, fitz, io, hashlib, sys
from PIL import Image
# usage: python optimize_master.py <canva-export.pdf> <out.pdf> [dpi=200] [jpeg_quality=80]   (needs: pip install pikepdf pymupdf pillow)
SRC=sys.argv[1]; DST=sys.argv[2]
DPI=float(sys.argv[3]) if len(sys.argv)>3 else 200; Q=int(sys.argv[4]) if len(sys.argv)>4 else 80
# display sizes per xref
doc=fitz.open(SRC); disp={}
for p in doc:
    for info in p.get_image_info(xrefs=True):
        x=info['xref']
        if not x: continue
        b=info['bbox']; w=abs(b[2]-b[0]); h=abs(b[3]-b[1])
        o=disp.get(x,(0,0)); disp[x]=(max(o[0],w),max(o[1],h))
pdf=pikepdf.open(SRC)
before=after=0
for obj in list(pdf.objects):
    if not (isinstance(obj,pikepdf.Stream) and obj.get('/Subtype')=='/Image'): continue
    xref=obj.objgen[0]
    if xref not in disp: continue
    raw=len(obj.read_raw_bytes())
    try:
        pim=pikepdf.PdfImage(obj); img=pim.as_pil_image()
    except Exception as e:
        print('skip',xref,e); continue
    W,H=img.size; dw,dh=disp[xref]
    tw=max(1,int(dw/72*DPI)); th=max(1,int(dh/72*DPI))
    scale=min(1.0, max(tw/W, th/H))
    hasmask='/SMask' in obj
    if scale<0.8:
        nw,nh=max(1,round(W*scale)),max(1,round(H*scale))
    else: nw,nh=W,H
    if raw<40000 and (nw,nh)==(W,H): continue
    if img.mode not in ('RGB','L'): img=img.convert('RGB')
    if (nw,nh)!=(W,H): img=img.resize((nw,nh),Image.LANCZOS)
    buf=io.BytesIO(); img.save(buf,'JPEG',quality=Q,optimize=True,progressive=False)
    jb=buf.getvalue()
    if len(jb)>=raw*0.9 and (nw,nh)==(W,H): continue
    if hasmask and (nw,nh)!=(W,H):
        sm=obj.SMask; mimg=pikepdf.PdfImage(sm).as_pil_image().convert('L').resize((nw,nh),Image.LANCZOS)
        import zlib; sm.write(zlib.compress(mimg.tobytes(),9),filter=pikepdf.Name.FlateDecode)
        sm.Width=nw; sm.Height=nh; sm.ColorSpace=pikepdf.Name.DeviceGray; sm.BitsPerComponent=8
        if '/DecodeParms' in sm: del sm['/DecodeParms']
    obj.write(jb,filter=pikepdf.Name.DCTDecode)
    obj.Width=nw; obj.Height=nh; obj.BitsPerComponent=8
    obj.ColorSpace=pikepdf.Name.DeviceRGB if img.mode=='RGB' else pikepdf.Name.DeviceGray
    for k in ('/DecodeParms','/Decode'):
        if k in obj: del obj[k]
    before+=raw; after+=len(jb)
print('images',before,'->',after)
# dedupe identical image streams
seen={}
for page in pdf.pages:
    res=page.obj.get('/Resources')
    if res is None or '/XObject' not in res: continue
    xo=res.XObject
    for k in list(xo.keys()):
        o=xo[k]
        if o.get('/Subtype')!='/Image': continue
        h=hashlib.sha1(o.read_raw_bytes()+repr(sorted((kk,str(v)) for kk,v in o.items() if kk not in('/SMask',))).encode()).hexdigest()
        if '/SMask' in o: h+=hashlib.sha1(o.SMask.read_raw_bytes()).hexdigest()
        if h in seen: xo[k]=seen[h]
        else: seen[h]=o
pdf.remove_unreferenced_resources()
pdf.save(DST,compress_streams=True,object_stream_mode=pikepdf.ObjectStreamMode.generate,recompress_flate=True)
import os; print(DST,os.path.getsize(DST))
