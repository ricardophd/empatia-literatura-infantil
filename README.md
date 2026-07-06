# Empatía y literatura infantil: estudio pretest–postest

Análisis estadístico del efecto de una intervención basada en **literatura
infantil** sobre la **empatía** de un grupo de estudiantes de segundo grado,
mediante un diseño de medidas repetidas (pretest–postest) con una adaptación de
la **Escala de Empatía de Bryant** (22 ítems dicotómicos).

El repositorio contiene el pipeline reproducible (procesamiento, análisis,
figuras y generación del informe) y el **informe final en Word con formato APA**.

## Resultados principales

No se encontró evidencia estadística de un cambio en la empatía entre el
pretest y el postest (n = 9 pares con medición completa):

| Indicador | Resultado |
|---|---|
| Media pretest | 14.49 (DE = 2.29) |
| Media postest | 13.84 (DE = 3.10) |
| Diferencia media (IC 95 %) | −0.64 [−2.36, 1.07] |
| t de Student relacionada | t(8) = −0.86, p = .414 |
| Wilcoxon rangos con signo | p = .813 |
| Tamaño del efecto (d de Cohen) | −0.29 (pequeño) |
| Dosis (participación) vs cambio | r = .07, p = .861 |

> El reducido tamaño muestral limita la potencia estadística: la ausencia de
> significación **no** equivale a ausencia de efecto. Ver la sección de
> limitaciones en el informe.

## Estructura

```
empatia-literatura-infantil/
├── data/                 # Datos ANONIMIZADOS (versionados)
│   ├── empatia_escala.csv
│   ├── actividades.csv
│   ├── bryant_items.csv
│   └── README.md         # Diccionario de variables
├── data_raw/             # Datos crudos con nombres (NO versionado; ver README)
├── src/
│   ├── 00_anonimizar.py  # Cruda -> anonimizada (solo custodio de los datos)
│   ├── 01_analisis.py    # Descriptivos + inferencial -> results/
│   ├── 02_figuras.py     # Figuras APA -> results/figures/
│   └── 03_reporte.js     # Genera el informe .docx
├── results/
│   ├── results.json      # Todos los estadísticos
│   ├── *.csv             # Tablas intermedias
│   └── figures/*.png     # Figuras 1–4
├── report/
│   └── Informe_Empatia_Literatura_Infantil.docx
├── requirements.txt
├── package.json
├── LICENSE
└── README.md
```

## Reproducir el análisis

Requisitos: Python 3.10+ y Node.js 18+.

```bash
# 1. Dependencias
pip install -r requirements.txt
npm install          # instala 'docx' para el informe

# 2. Análisis y figuras (usan los datos anonimizados de data/)
python src/01_analisis.py
python src/02_figuras.py

# 3. Generar el informe en Word
node src/03_reporte.js
```

El informe se escribe en `report/Informe_Empatia_Literatura_Infantil.docx`.

> Regenerar los datos anonimizados desde los crudos (paso opcional, solo si
> dispones de los originales en `data_raw/`): `python src/00_anonimizar.py`.

## Privacidad y ética

Los microdatos originales contienen **nombres de menores de edad**. Este
repositorio publica únicamente datos **anonimizados** (códigos `E01`–`E10`) y
el texto de los diarios de campo depurado de nombres. Los archivos crudos están
excluidos por `.gitignore` y no deben subirse. El uso de los datos debe
respetar el consentimiento informado y la normativa de protección de datos
aplicable.

## Método (resumen)

- **Instrumento:** adaptación de la Escala de Empatía de Bryant, 22 ítems Sí/No.
- **Puntuación:** 1 punto por respuesta empática según la dirección del ítem
  (rango 0–22); prorrateo por ítems faltantes.
- **Intervención:** 6 sesiones de lectura mediada de literatura infantil.
- **Análisis:** Shapiro–Wilk, t para muestras relacionadas y Wilcoxon de rangos
  con signo; d de Cohen; correlación dosis–cambio.

## Licencia

Código bajo licencia **MIT** (ver `LICENSE`). Los contenidos del informe y los
datos anonimizados se comparten con fines de investigación y educativos.
