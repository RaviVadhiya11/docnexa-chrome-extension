from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
Path(".test-output").mkdir(exist_ok=True)
im=Image.new("RGB",(1400,500),"white")
ImageDraw.Draw(im).text((60,120),"DOCNEXA SEARCHABLE DOCUMENT",font=ImageFont.truetype("DejaVuSans.ttf",54),fill="black")
im.save(".test-output/ocr.png")
