from PIL import Image,ImageDraw,ImageFont,ImageFilter
FONT='/home/claude/kiara/fonts/Montserrat[wght].ttf'
def font(sz,w=b'Black'):
    f=ImageFont.truetype(FONT,sz);f.set_variation_by_name(w);return f
W,H=1080,1920
bg=Image.open('stills/clean_t57.jpg').convert('RGB')
g=Image.new('L',(W,H));d=ImageDraw.Draw(g)
for y in range(H):
    t=y/H; a=int(245*(1-t/0.5)) if t<0.5 else (int(210*((t-0.78)/0.22)) if t>0.78 else 0)
    d.line([(0,y),(W,y)],fill=max(0,a))
bg.paste(Image.new('RGB',(W,H),(10,14,30)),(0,0),g)
hk=Image.open('stills/clean_t133.jpg').convert('RGB').crop((140,300,940,1100)).resize((440,440))
m=Image.new('L',hk.size,0);ImageDraw.Draw(m).rounded_rectangle((0,0,439,439),28,fill=255)
card=Image.new('RGBA',(470,470),(0,0,0,0));sh=Image.new('RGBA',(470,470),(0,0,0,0));ImageDraw.Draw(sh).rounded_rectangle((15,25,455,465),30,fill=(0,0,0,150));card.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)))
hk2=hk.convert('RGBA');hk2.putalpha(m);card.alpha_composite(hk2,(15,15));card=card.rotate(-5,expand=True,resample=Image.BICUBIC)
bg=bg.convert('RGBA');bg.alpha_composite(card,(560,1020))
d=ImageDraw.Draw(bg)
lf=font(40,b'ExtraBold');label='DOKUMENTARI · MELAKA';tw=d.textlength(label,font=lf);x0=(W-tw)//2-28
d.rounded_rectangle([x0,250,x0+tw+56,318],radius=14,fill=(220,30,45));d.text((W//2,284),label,font=lf,fill='white',anchor='mm')
y=360
for txt,col,sz in [('SATU LAMPU MERAH,','white',120),('6 KENDERAAN,','white',140),('1 NYAWA',(255,205,40),170)]:
    f=font(sz)
    while d.textlength(txt,font=f)>W-90: sz-=4;f=font(sz)
    d.text((W//2,y),txt,font=f,fill=col,anchor='ma',stroke_width=8,stroke_fill=(0,0,0));y+=int(sz*1.08)
d.text((W//2,205),'@ammarcreava',font=font(38,b'Bold'),fill='white',anchor='mm',stroke_width=5,stroke_fill='black')
lg=Image.open('assets/logo_ac.png').convert('RGBA').resize((170,170));bg.alpha_composite(lg,(W-230,1690))
bg.convert('RGB').save('thumb_doc.png')
