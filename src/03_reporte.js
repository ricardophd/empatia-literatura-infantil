// Reporte APA - Empatía pre/post - español
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  ImageRun, PageBreak, LevelFormat, Footer, PageNumber
} = require("docx");

const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "results", "figures");   // imágenes
const REPORTDIR = path.join(ROOT, "report");
const FONT = "Times New Roman";
const SZ = 24;         // 12pt (half-points)
const CONTENT_W = 9360; // DXA (6.5in)

// ---------- helpers ----------
const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const TOP = { style: BorderStyle.SINGLE, size: 6, color: "000000" };

function t(text, o = {}) {
  return new TextRun({ text, font: FONT, size: o.size || SZ, bold: o.bold, italics: o.italics, color: o.color });
}
function p(runs, o = {}) {
  return new Paragraph({
    children: Array.isArray(runs) ? runs : [runs],
    alignment: o.align,
    spacing: { line: o.line || 360, after: o.after == null ? 120 : o.after, before: o.before || 0 },
    indent: o.firstLine ? { firstLine: 480 } : undefined,
  });
}
function body(text, o = {}) {
  return p([t(text)], { line: 360, after: 120, firstLine: o.firstLine !== false, align: AlignmentType.JUSTIFIED, ...o });
}
function h1(text) {
  return new Paragraph({
    children: [t(text, { bold: true, size: 26, color: "000000" })],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 240, after: 120 },
  });
}
function h2(text) {
  return new Paragraph({
    children: [t(text, { bold: true, italics: true, color: "000000" })],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 180, after: 80 },
  });
}
function img(file, w, h) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 60 },
    children: [new ImageRun({ type: "png", data: fs.readFileSync(`${OUT}/${file}`), transformation: { width: w, height: h } })],
  });
}
// APA figure block: number (bold), title (italic), image, note
function figure(num, title, file, w, h, note) {
  const arr = [
    p([t(`Figura ${num}`, { bold: true })], { after: 0, line: 360 }),
    p([t(title, { italics: true })], { after: 80, line: 360 }),
    img(file, w, h),
  ];
  if (note) arr.push(p([t("Nota. ", { italics: true, size: 22 }), t(note, { size: 22 })], { after: 160, line: 300 }));
  return arr;
}
// APA table cell
function cell(runs, o = {}) {
  return new TableCell({
    width: { size: o.w, type: WidthType.DXA },
    margins: { top: 40, bottom: 40, left: 80, right: 80 },
    borders: {
      top: o.top ? TOP : NONE, bottom: o.bottom ? TOP : NONE,
      left: NONE, right: NONE,
    },
    shading: o.shade ? { type: ShadingType.CLEAR, color: "auto", fill: o.shade } : undefined,
    children: (Array.isArray(runs) ? runs : [runs]).map(r =>
      new Paragraph({ alignment: o.align || AlignmentType.LEFT, spacing: { after: 0, line: 276 },
        children: [t(r, { bold: o.bold, italics: o.italics, size: o.size || 22 })] })),
    verticalAlign: "center",
  });
}
// APA table: header row bordered top+bottom, last row bordered bottom
function apaTable(num, title, note, colW, header, rows) {
  const totalW = colW.reduce((a, b) => a + b, 0);
  const headRow = new TableRow({ children: header.map((hh, i) =>
    cell(hh, { w: colW[i], bold: true, top: true, bottom: true, align: i === 0 ? AlignmentType.LEFT : AlignmentType.CENTER })) });
  const bodyRows = rows.map((r, ri) => new TableRow({ children: r.map((cc, i) =>
    cell(cc, { w: colW[i], bottom: ri === rows.length - 1, align: i === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
      italics: colW[i] === -999 })) }));
  const els = [
    p([t(`Tabla ${num}`, { bold: true })], { after: 0, line: 360 }),
    p([t(title, { italics: true })], { after: 80, line: 360 }),
    new Table({ columnWidths: colW, width: { size: totalW, type: WidthType.DXA },
      rows: [headRow, ...bodyRows],
      borders: { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE } }),
  ];
  if (note) els.push(p([t("Nota. ", { italics: true, size: 22 }), t(note, { size: 22 })], { before: 40, after: 160, line: 300 }));
  else els.push(p([t("")], { after: 120 }));
  return els;
}

// ============ CONTENIDO ============
const K = [];
// Portada / título
K.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 480, after: 120, line: 360 },
  children: [t("Efecto de una intervención basada en literatura infantil sobre la empatía en niños de educación inicial: un estudio pretest–postest", { bold: true, size: 30 })] }));
K.push(p([t("Informe de resultados", { size: 24 })], { align: AlignmentType.CENTER, after: 40 }));
K.push(p([t("Análisis estadístico de la Escala de Empatía de Bryant (adaptada)", { italics: true, size: 22 })], { align: AlignmentType.CENTER, after: 240 }));

// Resumen
K.push(p([t("Resumen", { bold: true })], { align: AlignmentType.CENTER, after: 80 }));
K.push(p([t("Se evaluó el efecto de una intervención de seis sesiones basada en literatura infantil sobre la empatía de un grupo de niños y niñas de segundo grado, mediante un diseño de medidas repetidas (pretest–postest) con una adaptación de la Escala de Empatía de Bryant (22 ítems dicotómicos). Diez estudiantes respondieron el pretest y nueve el postest; el análisis inferencial se realizó sobre los nueve casos con medición completa en ambos momentos. La media del puntaje total de empatía pasó de 14.49 (DE = 2.29) en el pretest a 13.84 (DE = 3.10) en el postest. La prueba t para muestras relacionadas, t(8) = −0.86, p = .414, y la prueba de Wilcoxon de rangos con signo, p = .813, no evidenciaron un cambio estadísticamente significativo; el tamaño del efecto fue pequeño (d de Cohen = −0.29). Tampoco se observó una asociación significativa entre el nivel de participación en las actividades y el cambio en la empatía. Se discuten estos hallazgos a la luz del reducido tamaño muestral y de las características del instrumento.", { size: 22 })], { line: 300, align: AlignmentType.JUSTIFIED, after: 120, firstLine: false }));
K.push(p([t("Palabras clave: ", { italics: true, size: 22 }), t("empatía, literatura infantil, educación inicial, diseño pretest–postest, Escala de Bryant.", { size: 22 })], { line: 300, after: 200, firstLine: false }));

// 1. Introducción
K.push(h1("Introducción"));
K.push(body("El desarrollo de la empatía en la primera infancia constituye un objetivo central de la educación socioemocional, por su papel en la convivencia, la conducta prosocial y la toma de perspectiva. La literatura infantil, mediada a través de la lectura compartida y el diálogo, ha sido señalada como un recurso pedagógico que permite a los niños entrar en contacto con los estados emocionales de los personajes, reconocer perspectivas distintas de la propia y elaborar sus experiencias afectivas."));
K.push(body("El presente informe examina si una intervención basada en literatura infantil, compuesta por seis sesiones de lectura mediada, produjo un cambio en la empatía de un grupo de estudiantes de segundo grado. Para ello se comparó el puntaje de empatía obtenido antes (pretest) y después (postest) de la intervención mediante una adaptación de la Escala de Empatía de Bryant. La pregunta que guía el análisis es: ¿existe un cambio estadísticamente significativo en la empatía entre el pretest y el postest?"));

// 2. Método
K.push(h1("Método"));
K.push(h2("Participantes"));
K.push(body("Participaron 10 estudiantes de segundo grado (5 niñas y 5 niños). Los 10 respondieron la escala en el pretest (21 de abril de 2026) y 9 en el postest (a partir del 20 de junio de 2026). Una estudiante no completó el postest, por lo que el análisis de medidas repetidas se basó en los 9 casos con datos completos en ambos momentos. El emparejamiento pretest–postest se realizó por el nombre del estudiante, contemplando variaciones ortográficas menores (p. ej., «Emiliano»/«Emilio», «Yosneide»/«Yosneider»)."));

K.push(h2("Instrumento"));
K.push(body("Se empleó una adaptación de la Escala de Empatía de Bryant (Index of Empathy for Children and Adolescents), compuesta por 22 ítems con formato de respuesta dicotómico (Sí/No). Cada ítem se puntuó de acuerdo con su dirección: en los ítems de dirección positiva la respuesta afirmativa indica empatía, mientras que en los de dirección negativa (ítems inversos) la respuesta empática es la negativa. A cada respuesta empática se le asignó 1 punto y a la no empática 0, de modo que el puntaje total oscila entre 0 y 22, donde valores más altos reflejan mayor empatía. En los pocos casos con ítems sin respuesta, el puntaje total se prorrateó a partir de los ítems válidos, lo que explica algunos valores con decimales."));

K.push(h2("Intervención"));
K.push(body("La intervención consistió en seis sesiones de lectura mediada de literatura infantil, orientadas al reconocimiento emocional, la toma de perspectiva y la conducta prosocial. La Tabla 1 resume las sesiones."));
K.push(...apaTable(1, "Sesiones de la intervención basada en literatura infantil",
  "G02 = segundo grado. Elaboración a partir del registro de actividades.",
  [1500, 3900, 3960],
  ["Fecha", "Obra / actividad", "Objetivo (síntesis)"],
  [
    ["08/04/2026", "El pájaro del alma", "Reconocer que las otras personas pueden tener estados emocionales distintos a los propios."],
    ["14/04/2026", "El corazón y la botella", "Reconocer los estados emocionales de los otros y su sensibilidad frente a los cambios."],
    ["22/04/2026", "¿Por qué estás triste?", "Promover sensibilidad frente a la tristeza ajena y disposición al acompañamiento."],
    ["28/04/2026", "Los carpinchos", "Identificar emociones y necesidades y proponer acciones de ayuda e inclusión."],
    ["06/05/2026", "El cazo de Lorenzo", "Reconocer cuándo otros necesitan ayuda y plantear acciones de acompañamiento."],
    ["12/05/2026", "Nos tratamos bien", "Poner en práctica acciones de buen trato en una actividad colectiva."],
  ]));

K.push(h2("Procedimiento y análisis de datos"));
K.push(body("Los datos se procesaron en Python (pandas, SciPy). Tras puntuar y emparejar los registros, se calcularon estadísticos descriptivos del puntaje total en cada fase. Para contrastar el cambio pretest–postest se evaluó la normalidad de las diferencias con la prueba de Shapiro–Wilk y se aplicaron, de forma complementaria, la prueba t para muestras relacionadas y la prueba no paramétrica de Wilcoxon de rangos con signo, apropiada dado el reducido tamaño muestral. El tamaño del efecto se estimó con la d de Cohen para medidas repetidas. Adicionalmente, se exploró la relación entre la dosis de la intervención (asistencia y grado de participación) y el cambio individual en la empatía mediante coeficientes de correlación. El nivel de significación se fijó en α = .05."));

// 3. Resultados
K.push(h1("Resultados"));
K.push(h2("Análisis descriptivo"));
K.push(body("La Tabla 2 presenta los estadísticos descriptivos del puntaje total de empatía en los 9 casos con medición completa. En promedio, el puntaje disminuyó ligeramente del pretest al postest (diferencia media = −0.64 puntos), con un aumento de la dispersión en el postest. La Figura 1 muestra las medias con sus intervalos de confianza del 95 % y los puntajes individuales."));
K.push(...apaTable(2, "Estadísticos descriptivos del puntaje total de empatía (pares completos, n = 9)",
  "M = media; DE = desviación estándar; Mdn = mediana. Rango posible del puntaje: 0–22. La diferencia se calculó como Postest − Pretest.",
  [2760, 1320, 1320, 1320, 1320, 1320],
  ["Fase", "M", "DE", "Mdn", "Mín.", "Máx."],
  [
    ["Pretest", "14.49", "2.29", "15.00", "9.26", "17.81"],
    ["Postest", "13.84", "3.10", "14.00", "9.00", "18.70"],
    ["Diferencia", "−0.64", "2.23", "0.00", "−6.00", "1.00"],
  ]));
K.push(...figure(1, "Puntaje total de empatía en el pretest y el postest (medias e IC 95 %)",
  "fig1_medias.png", 400, 323,
  "Los círculos grises representan los puntajes individuales (n = 9); los marcadores negros indican la media con su intervalo de confianza del 95 %."));

K.push(h2("Cambios individuales"));
K.push(body("La Tabla 3 y la Figura 2 muestran las trayectorias individuales. La mayoría de los estudiantes mantuvo un puntaje estable; cuatro casos no variaron, tres aumentaron levemente y dos disminuyeron. El descenso de la media grupal se explica en buena medida por un caso atípico (Rodríguez Aguirre, Daniel), cuyo puntaje bajó 6 puntos."));
K.push(...apaTable(3, "Puntaje total de empatía por estudiante en el pretest y el postest",
  "El estudiante marcado con guion (—) no completó el postest y se excluyó del análisis inferencial. Dif. = Postest − Pretest.",
  [4560, 1600, 1600, 1600],
  ["Estudiante", "Pretest", "Postest", "Dif."],
  [
    ["Aguirre David, Megan Melissa", "14.00", "14.00", "0.00"],
    ["Chirinos Munelo, Osmer David", "14.30", "12.00", "−2.30"],
    ["Espinoza Calderón, Yosneider Elián", "15.00", "16.00", "1.00"],
    ["Gómez Jaramillo, Emiliano", "15.00", "15.00", "0.00"],
    ["González Palacios, Elizabeth", "16.00", "16.00", "0.00"],
    ["Quintero Garzón, María Salomé", "17.81", "18.70", "0.89"],
    ["Rodríguez Aguirre, Daniel", "15.00", "9.00", "−6.00"],
    ["Salazar Moncada, Maximiliano", "9.26", "9.90", "0.64"],
    ["Zapata Tuberquia, Lía Naiara", "14.00", "14.00", "0.00"],
    ["Vélez Osorio, Carla Michel", "17.00", "—", "—"],
  ]));
K.push(...figure(2, "Trayectorias individuales del puntaje de empatía entre el pretest y el postest",
  "fig2_trayectorias.png", 400, 323,
  "Cada línea delgada representa a un estudiante (verde = aumento, rojo = descenso, gris = sin cambio). La línea negra gruesa indica la media del grupo."));

K.push(h2("Análisis inferencial"));
K.push(body("Las diferencias pretest–postest no se ajustaron a la normalidad, Shapiro–Wilk W = 0.70, p = .001, lo que justifica priorizar la prueba no paramétrica. Ni la prueba t para muestras relacionadas, t(8) = −0.86, p = .414, ni la prueba de Wilcoxon de rangos con signo, p = .813, indicaron un cambio estadísticamente significativo en la empatía entre ambos momentos. El intervalo de confianza del 95 % para la diferencia media incluyó el cero [−2.36, 1.07] y el tamaño del efecto fue pequeño (d = −0.29). En conjunto, no se encontró evidencia estadística de un cambio en el puntaje de empatía atribuible a la intervención. La Tabla 4 resume estos resultados."));
K.push(...apaTable(4, "Resultados de las pruebas de contraste pretest–postest (n = 9)",
  "gl = grados de libertad; IC = intervalo de confianza; d = d de Cohen para medidas repetidas. La significación de Wilcoxon corresponde a la prueba exacta bilateral.",
  [3960, 2700, 2700],
  ["Prueba / estadístico", "Valor", "p"],
  [
    ["Shapiro–Wilk (diferencias), W", "0.70", ".001"],
    ["t de Student relacionada, t(8)", "−0.86", ".414"],
    ["Wilcoxon rangos con signo, W", "6.00", ".813"],
    ["Diferencia media (IC 95 %)", "−0.64 [−2.36, 1.07]", "—"],
    ["Tamaño del efecto, d de Cohen", "−0.29", "—"],
  ]));

K.push(h2("Cambio por ítem"));
K.push(body("El análisis ítem a ítem (Figura 3) muestra cambios de pequeña magnitud y en ambas direcciones. Los mayores incrementos en la proporción de respuesta empática se observaron en el ítem 22 («No me siento mal cuando castigan a un compañero…», +0.33) y el ítem 18 (+0.29); los mayores descensos, en el ítem 1 («Me siento triste al ver a una niña que no encuentra a nadie con quien jugar», −0.33) y el ítem 15 (−0.29). Estos patrones dispersos, sin una tendencia sistemática al alza, son coherentes con la ausencia de un efecto global."));
K.push(...figure(3, "Cambio en la proporción de respuesta empática por ítem (Postest − Pretest)",
  "fig3_items.png", 400, 450,
  "Valores positivos (verde) indican aumento de la respuesta empática; negativos (rojo), descenso. El signo entre paréntesis indica la dirección de puntuación del ítem (+ directo, − inverso). n = 9."));

K.push(h2("Dosis de la intervención y cambio en la empatía"));
K.push(body("Los nueve estudiantes del análisis asistieron a las seis sesiones, por lo que la asistencia no presentó variabilidad. El grado de participación medio osciló entre 1.33 y 2.00 (en una escala de 0 = No, 1 = Parcialmente, 2 = Totalmente). La Tabla 5 detalla la dosis por estudiante. No se halló asociación significativa entre la participación media y el cambio en la empatía, r = .07, p = .861 (Spearman ρ = .03, p = .946); la Figura 4 ilustra esta relación prácticamente nula."));
K.push(...apaTable(5, "Asistencia y participación en las actividades por estudiante",
  "Asistencia sobre 6 sesiones. Participación media en escala 0–2 (0 = No, 1 = Parcialmente, 2 = Totalmente), calculada sobre las sesiones a las que asistió. * No completó el postest.",
  [4160, 1200, 1400, 1400, 1200],
  ["Estudiante", "Asist.", "% Asist.", "Part. media", "Dif."],
  [
    ["Aguirre David, Megan Melissa", "6", "100", "1.67", "0.00"],
    ["Chirinos Munelo, Osmer David", "6", "100", "1.50", "−2.30"],
    ["Espinoza Calderón, Yosneider Elián", "6", "100", "2.00", "1.00"],
    ["Gómez Jaramillo, Emiliano", "6", "100", "1.83", "0.00"],
    ["González Palacios, Elizabeth", "6", "100", "2.00", "0.00"],
    ["Quintero Garzón, María Salomé", "6", "100", "1.33", "0.89"],
    ["Rodríguez Aguirre, Daniel", "6", "100", "1.67", "−6.00"],
    ["Salazar Moncada, Maximiliano", "6", "100", "1.33", "0.64"],
    ["Zapata Tuberquia, Lía Naiara", "6", "100", "1.83", "0.00"],
    ["Vélez Osorio, Carla Michel *", "1", "17", "2.00", "—"],
  ]));
K.push(...figure(4, "Relación entre la participación media en las actividades y el cambio en la empatía",
  "fig4_dosis.png", 400, 323,
  "Cada punto representa a un estudiante (n = 9). La línea discontinua es el ajuste lineal de mínimos cuadrados. r = .07, p = .861."));

// 4. Discusión
K.push(h1("Discusión"));
K.push(body("Los resultados no aportan evidencia estadística de un cambio en la empatía, medida con la escala de Bryant, entre el pretest y el postest. Tanto la prueba paramétrica como la no paramétrica coincidieron en la ausencia de significación, el intervalo de confianza incluyó el cero y el tamaño del efecto fue pequeño y de signo negativo. El análisis por ítem y el de dosis reforzaron esta conclusión: los cambios fueron dispersos y de escasa magnitud, y la participación en las actividades no se asoció con el cambio individual."));
K.push(body("Este hallazgo cuantitativo debe interpretarse con cautela y de forma complementaria a la evidencia cualitativa registrada en los diarios de campo, que documentó procesos de reconocimiento emocional, toma de perspectiva y reflexión prosocial durante las sesiones. Es posible que tales procesos, observables en la interacción, no se reflejen en una escala breve, autoinformada y dicotómica aplicada a niños pequeños, o que requieran un periodo más prolongado para consolidarse en cambios medibles."));
K.push(h2("Limitaciones"));
K.push(body("El estudio presenta limitaciones importantes. La principal es el tamaño muestral (n = 9 pares), que reduce drásticamente la potencia estadística: solo cambios muy grandes podrían alcanzar significación, por lo que la ausencia de esta no equivale a ausencia de efecto. El diseño carece de grupo de control, lo que impide descartar explicaciones alternativas. El formato dicotómico y la aplicación autoinformada en edades tempranas pueden introducir variabilidad de respuesta; de hecho, la consistencia interna del instrumento no pudo estimarse de manera estable con esta muestra. Finalmente, un caso atípico influyó de forma notable en la media grupal. Se recomienda replicar el estudio con una muestra mayor, un grupo de comparación y, de ser posible, medidas complementarias (observacionales o basadas en tareas) de la empatía."));

// Referencias (breve)
K.push(h1("Referencias"));
const refs = [
  "Bryant, B. K. (1982). An index of empathy for children and adolescents. Child Development, 53(2), 413–425.",
  "Cohen, J. (1988). Statistical power analysis for the behavioral sciences (2.ª ed.). Lawrence Erlbaum Associates.",
  "Decety, J., & Jackson, P. L. (2004). The functional architecture of human empathy. Behavioral and Cognitive Neuroscience Reviews, 3(2), 71–100.",
];
refs.forEach(r => K.push(new Paragraph({ children: [t(r)], spacing: { line: 360, after: 120 },
  indent: { left: 480, hanging: 480 } })));

// ---------- documento ----------
const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: SZ } } } },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [ new Paragraph({ alignment: AlignmentType.CENTER,
      children: [ new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 }) ] }) ] }) },
    children: K,
  }],
});

Packer.toBuffer(doc).then(b => {
  fs.writeFileSync(path.join(REPORTDIR, "Informe_Empatia_Literatura_Infantil.docx"), b);
  console.log("OK docx escrito:", b.length, "bytes");
});
