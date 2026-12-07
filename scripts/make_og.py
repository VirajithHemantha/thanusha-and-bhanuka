import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
src_path, out_path, fdir = sys.argv[1], sys.argv[2], sys.argv[3]
W,H=1200,630
SS=2
BG=(249,248,244)
GREEN=(92,108,62)
GOLD=(176,141,74)
src=Image.open(src_path).convert('RGB')
sw,sh=src.size
px=src.load()
def clean(x0,y0,x1,y1):
    for y in range(max(0,y0),min(sh,y1)):
        for x in range(max(0,x0),min(sw,x1)):
            r,g,b=px[x,y]
            if max(r,g,b)-min(r,g,b)<28 and (r+g+b)/3<240:
                px[x,y]=BG
# frame strips
clean(60,0,95,sh); clean(1592,0,1626,sh)
clean(0,60,sw,95); clean(0,2434,sw,2466)
for (cx,cy) in [(60,60),(1500,60),(60,2340),(1500,2340)]:
    clean(cx,cy,cx+130,cy+130)

dd=ImageDraw.Draw(src)
dd.rectangle([590,340,1110,780],fill=BG)   # old monogram
dd.rectangle([420,950,1330,1710],fill=BG)  # old names + divider
def isolate(box, fade):
    c=src.crop(box)
    d=ImageChops.difference(c,Image.new('RGB',c.size,BG)).convert('L')
    m=d.point(lambda v: 0 if v<5 else min(255,(v-5)*20)).filter(ImageFilter.GaussianBlur(1.5))
    # fade inner edges
    w,h=c.size
    g=Image.new('L',c.size,255); gd=ImageDraw.Draw(g)
    for side,n in fade.items():
        for i in range(n):
            a=int(255*i/n)
            if side=='l': gd.line([(i,0),(i,h)],fill=a)
            if side=='b': gd.line([(0,h-1-i),(w,h-1-i)],fill=a)
            if side=='t': gd.line([(0,i),(w,i)],fill=a)
            if side=='r': gd.line([(w-1-i,0),(w-1-i,h)],fill=a)
    m=ImageChops.multiply(m,g)
    c.putalpha(m); return c

tr=isolate((930,0,sw,1120),{'l':40,'b':60})
bl=isolate((0,1150,900,sh),{'t':60,'r':40})

canvas=Image.new('RGB',(W*SS,H*SS),BG)
# subtle paper vignette
vig=Image.new('L',(W*SS,H*SS),0); vd=ImageDraw.Draw(vig)
vd.ellipse([-W*SS*0.2,-H*SS*0.4,W*SS*1.2,H*SS*1.4],fill=255)
vig=vig.filter(ImageFilter.GaussianBlur(120))
canvas=Image.composite(canvas,Image.new('RGB',canvas.size,(238,236,228)),vig)

def place(img,scale,pos):
    im=img.resize((int(img.width*scale),int(img.height*scale)),Image.LANCZOS)
    x,y=pos
    if x<0: x=W*SS-im.width+x+1
    if y<0: y=H*SS-im.height+y+1
    canvas.paste(im,(int(x),int(y)),im)

d=ImageDraw.Draw(canvas)
# frame (double line with notched corners)
def frame(inset,width,col):
    i=inset*SS; r=18*SS
    x0,y0,x1,y1=i,i,W*SS-i,H*SS-i
    d.line([(x0+r,y0),(x1-r,y0)],fill=col,width=width)
    d.line([(x0+r,y1),(x1-r,y1)],fill=col,width=width)
    d.line([(x0,y0+r),(x0,y1-r)],fill=col,width=width)
    d.line([(x1,y0+r),(x1,y1-r)],fill=col,width=width)
    for (cx,cy,st) in [(x0,y0,0),(x1,y0,90),(x1,y1,180),(x0,y1,270)]:
        d.arc([cx-r,cy-r,cx+r,cy+r],start=st,end=st+90,fill=col,width=width)
frame(22,3,(170,178,152)); frame(30,2,(190,196,174))

place(tr,0.56,(-1,0))
place(bl,0.56,(0,-1))

F=lambda n,s: ImageFont.truetype(f"{fdir}/{n}",int(s*SS))
cx=W*SS//2
def ctext(y,txt,font,fill,spacing=0):
    if spacing:
        widths=[d.textlength(ch,font=font) for ch in txt]
        tot=sum(widths)+spacing*SS*(len(txt)-1)
        x=cx-tot/2
        for ch,w in zip(txt,widths):
            d.text((x,y),ch,font=font,fill=fill,anchor='ls'); x+=w+spacing*SS
    else:
        d.text((cx,y),txt,font=font,fill=fill,anchor='ms')

# monogram
my=118*SS; R=46*SS
d.ellipse([cx-R,my-R,cx+R,my+R],outline=GOLD,width=2*SS)
d.ellipse([cx-R-6*SS,my-R-6*SS,cx+R+6*SS,my+R+6*SS],outline=(205,184,140),width=1*SS)
mf=F('Cinzel.ttf',40); mf.set_variation_by_name('Bold') if hasattr(mf,'set_variation_by_name') else None
d.text((cx-14*SS,my+2*SS),"T",font=mf,fill=GOLD,anchor='mm')
d.text((cx+16*SS,my+10*SS),"B",font=mf,fill=GOLD,anchor='mm')

sm=F('Montserrat.ttf',15); sm.set_variation_by_name('Medium')
ctext(208*SS,"TOGETHER WITH THEIR FAMILIES",sm,(105,114,88),spacing=4)
nf=F('GreatVibes.ttf',92)
ctext(318*SS,"Thanusha & Bhanuka",nf,GREEN)
# divider with leaf
dy=356*SS
d.line([(cx-150*SS,dy),(cx-22*SS,dy)],fill=(150,160,125),width=2*SS)
d.line([(cx+22*SS,dy),(cx+150*SS,dy)],fill=(150,160,125),width=2*SS)
for sgn in (-1,1):
    d.ellipse([cx+sgn*10*SS-6*SS,dy-5*SS,cx+sgn*10*SS+6*SS,dy+5*SS],fill=(140,155,110))
d.ellipse([cx-4*SS,dy-12*SS,cx+4*SS,dy+4*SS],fill=(120,138,92))
df=F('Cinzel.ttf',34)
ctext(420*SS,"04 · 03 · 2027",df,GOLD,spacing=3)
ctext(462*SS,"THURSDAY  ·  THE PHARO, NITTAMBUWA",sm,(95,104,80),spacing=3)
sf=F('GreatVibes.ttf',34)
ctext(520*SS,"We invite you to celebrate with us",sf,(120,135,90))

out=canvas.resize((W,H),Image.LANCZOS)
out.save(out_path,quality=90,optimize=True,progressive=True)
print('ok')
