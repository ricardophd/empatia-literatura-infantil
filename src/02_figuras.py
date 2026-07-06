# -*- coding: utf-8 -*-
"""02_figuras.py — Figuras estilo APA 7. Lee results/, escribe results/figures/."""
import pandas as pd, numpy as np, json
from pathlib import Path
import matplotlib.pyplot as plt
from matplotlib import rcParams
from scipy import stats

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "results"; FIG = RES / "figures"; FIG.mkdir(exist_ok=True)
rcParams.update({"font.family": "DejaVu Sans", "font.size": 11,
    "axes.spines.top": False, "axes.spines.right": False,
    "axes.edgecolor": "black", "axes.linewidth": 0.8})
GRAY, LGRAY, DK = "#4D4D4D", "#BFBFBF", "#222222"

merged = pd.read_csv(RES / "emparejamiento.csv")
paired = merged.dropna(subset=["pre", "post"]).copy()
items = pd.read_csv(RES / "items_cambio.csv")
dm = pd.read_csv(RES / "dosis_cambio.csv")
R = json.load(open(RES / "results.json"))

# Figura 1: medias con IC95 + puntos
fig, ax = plt.subplots(figsize=(5.2, 4.2))
for i, g in enumerate(["pre", "post"]):
    v = paired[g].values; m = v.mean()
    ci = stats.t.ppf(.975, len(v) - 1) * v.std(ddof=1) / np.sqrt(len(v))
    jit = np.random.default_rng(1).normal(0, .04, len(v))
    ax.scatter(np.full(len(v), i + 1) + jit, v, color=LGRAY, s=30, zorder=2,
               edgecolor="white", linewidth=.5)
    ax.errorbar(i + 1, m, yerr=ci, fmt="o", color=DK, markersize=8, capsize=5,
                elinewidth=1.4, zorder=3)
ax.set_xticks([1, 2]); ax.set_xticklabels(["Pretest", "Postest"])
ax.set_xlim(.5, 2.5); ax.set_ylim(0, 22)
ax.set_ylabel("Puntaje total de empatía (0–22)"); ax.set_xlabel("Fase de medición")
fig.tight_layout(); fig.savefig(FIG / "fig1_medias.png", dpi=300, bbox_inches="tight"); plt.close()

# Figura 2: trayectorias
fig, ax = plt.subplots(figsize=(5.2, 4.2))
for _, r in paired.iterrows():
    col = "#B22222" if r.dif < 0 else ("#2E6B2E" if r.dif > 0 else GRAY)
    ax.plot([1, 2], [r.pre, r.post], "-o", color=col, alpha=.7, markersize=5, linewidth=1.3)
ax.plot([1, 2], [paired.pre.mean(), paired.post.mean()], "-s", color=DK,
        linewidth=2.6, markersize=9, label="Media del grupo", zorder=5)
ax.set_xticks([1, 2]); ax.set_xticklabels(["Pretest", "Postest"])
ax.set_xlim(.8, 2.2); ax.set_ylim(0, 22)
ax.set_ylabel("Puntaje total de empatía (0–22)"); ax.set_xlabel("Fase de medición")
ax.legend(frameon=False, loc="lower left", fontsize=9)
fig.tight_layout(); fig.savefig(FIG / "fig2_trayectorias.png", dpi=300, bbox_inches="tight"); plt.close()

# Figura 3: cambio por ítem
it = items.sort_values("cambio")
fig, ax = plt.subplots(figsize=(6.4, 7.2))
y = np.arange(len(it))
colors = ["#B22222" if c < 0 else ("#2E6B2E" if c > 0 else LGRAY) for c in it.cambio]
ax.barh(y, it.cambio, color=colors, edgecolor="black", linewidth=.4)
ax.axvline(0, color="black", linewidth=.8)
lbl = [f'{r["item"].replace("item", "Ítem ")} ({r["dir"]})' for _, r in it.iterrows()]
ax.set_yticks(y); ax.set_yticklabels(lbl, fontsize=8.5)
ax.set_xlabel("Cambio en la proporción de respuesta empática (Postest − Pretest)")
ax.set_xlim(-.6, .6)
fig.tight_layout(); fig.savefig(FIG / "fig3_items.png", dpi=300, bbox_inches="tight"); plt.close()

# Figura 4: dosis vs cambio
fig, ax = plt.subplots(figsize=(5.2, 4.2))
ax.scatter(dm.part_media, dm.dif, color=GRAY, s=45, edgecolor="black", linewidth=.5, zorder=3)
b, a = np.polyfit(dm.part_media, dm.dif, 1)
xx = np.linspace(dm.part_media.min(), dm.part_media.max(), 50)
ax.plot(xx, b * xx + a, color=DK, linewidth=1.4, linestyle="--")
ax.axhline(0, color=LGRAY, linewidth=.8, zorder=1)
ax.set_xlabel("Participación media en las actividades (0=No, 1=Parcial, 2=Total)")
ax.set_ylabel("Cambio en empatía (Postest − Pretest)")
rp = R["dose_corr"]["part"]
ax.text(.05, .95, f"r = {rp[0]:.2f}, p = {rp[1]:.2f}", transform=ax.transAxes, va="top", fontsize=9)
fig.tight_layout(); fig.savefig(FIG / "fig4_dosis.png", dpi=300, bbox_inches="tight"); plt.close()
print("Figuras generadas en results/figures/.")
