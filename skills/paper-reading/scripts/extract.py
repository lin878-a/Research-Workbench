"""Produce page-marked text locally. Requires pypdf for PDF input only."""
from pathlib import Path
import sys
from zipfile import ZipFile
from xml.etree import ElementTree as ET

def extract(path):
    if path.stat().st_size > 32*1024**2:
        raise ValueError('文件超过 32 MB，请先拆分')
    if path.suffix.lower()=='.pdf':
        from pypdf import PdfReader
        pdf=PdfReader(path)
        if pdf.is_encrypted or len(pdf.pages)>150:
            raise ValueError('需要未加密、150 页以内的文本型 PDF')
        parts=[]
        for n,p in enumerate(pdf.pages,1):
            text=(p.extract_text() or '').strip()
            if not text:
                print(f'第 {n} 页未读到文字，请检查扫描页',file=sys.stderr)
            parts.append(text)
        if not any(parts):
            raise ValueError('未读到正文，扫描件请先 OCR')
        return '\n'.join(f'[Page {n}]\n{text}' for n,text in enumerate(parts,1))
    if path.suffix.lower()=='.docx':
        with ZipFile(path) as z:
            info=z.getinfo('word/document.xml')
            if info.file_size>20*1024**2:raise ValueError('文档过大')
            xml=ET.fromstring(z.read(info))
        return '\n'.join(''.join(t.text or '' for t in p.findall('.//{*}t')) for p in xml.findall('.//{*}p'))
    return path.read_text(encoding='utf-8-sig')
if __name__=='__main__':
    print(extract(Path(sys.argv[1])))
