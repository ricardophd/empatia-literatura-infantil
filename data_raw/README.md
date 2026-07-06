# data_raw/ (NO versionado)

Esta carpeta es para los **microdatos crudos de LimeSurvey**, que contienen
**nombres de estudiantes menores de edad**. Su contenido está excluido del
control de versiones mediante `.gitignore` y **no debe subirse a GitHub**.

Para reproducir la anonimización desde cero, coloca aquí los archivos originales
con estos nombres exactos:

- `survey_617931_R_data_file.csv`  (escala de empatía)
- `survey_118932_R_data_file.csv`  (registro de actividades)
- `bryant_scale_items.csv`          (ítems de la escala)

Luego ejecuta:

```bash
python src/00_anonimizar.py
```

Esto genera las versiones anónimas en `../data/`. Si solo quieres reproducir el
análisis, **no necesitas** estos archivos: `data/` ya contiene los datos
anonimizados suficientes para correr `01_analisis.py`, `02_figuras.py` y
`03_reporte.js`.
