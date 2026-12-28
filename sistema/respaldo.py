"""Respaldo .xlsx de las dos bases:  python sistema/respaldo.py salida.xlsx [publico|privado]"""
import json, subprocess, sys
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation

d = json.loads(subprocess.run(['node', str(Path(__file__).with_name('exportar-esquema.mjs'))], capture_output=True, check=True).stdout.decode('utf-8'))
wb = Workbook(); wb.remove(wb.active)
FMT = {'entero': '0', 'dinero': '0', 'signo': '0', 'fecha': 'yyyy-mm-dd', 'fechahora': 'yyyy-mm-dd hh:mm:ss'}
for grupo, color in (('publico', 'B8912F'), ('privado', '1E1B16')):
    if len(sys.argv) > 2 and sys.argv[2] != grupo: continue
    for h in d[grupo]:
        ws = wb.create_sheet(h['nombre']); ws.sheet_properties.tabColor = color; ws.freeze_panes = 'A2'
        for fila in h['filas']: ws.append([None if v == '' else v for v in fila])
        for i, (campo, tipo) in enumerate(d['esquema'][h['nombre']].items(), 1):
            c = L(i); ws[f'{c}1'].font = Font(bold=True); ws[f'{c}1'].fill = PatternFill('solid', fgColor='F3E7C6')
            ws.column_dimensions[c].width = 48 if campo in ('descripcion', 'imagen_url', 'imagenes', 'detalles') else max(14, len(campo) + 3)
            for r in range(2, 502): ws[f'{c}{r}'].number_format = FMT.get(tipo, '@')
            dv = None
            if tipo.startswith('lista:'): dv = DataValidation(type='list', formula1='"' + ','.join(d['listas'][tipo[6:]]) + '"', allow_blank=True)
            elif tipo in ('entero', 'dinero'): dv = DataValidation(type='whole', operator='greaterThanOrEqual', formula1='0', allow_blank=True)
            if h['nombre'] == 'Catalogo' and campo == 'categoria': dv = DataValidation(type='list', formula1='Categorias!$A$2:$A$100', allow_blank=True)
            if dv: dv.showErrorMessage = True; ws.add_data_validation(dv); dv.add(f'{c}2:{c}1000')
wb.save(sys.argv[1]); print(len(wb.sheetnames), wb.sheetnames)
