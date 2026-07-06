# -*- coding: utf-8 -*-
"""
01_analisis.py — Análisis descriptivo e inferencial de la empatía (pre/post).
Lee los datos anonimizados de data/ y escribe resultados en results/.
"""
import pandas as pd, numpy as np, json
from pathlib import Path
from scipy import stats

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
RES = ROOT / "results"; RES.mkdir(exist_ok=True)

# ---------- 1. Ítems y dirección ----------
items = pd.read_csv(DATA / "bryant_items.csv")
items = items[items["var_id"].str.startswith("empatia")].reset_index(drop=True)
directions = dict(zip(items.var_id, items.var_direction))
labels = dict(zip(items.var_id, items.var_label))
n_items = len(items)
varlist = [f"item{i}" for i in range(1, n_items + 1)]

# ---------- 2. Escala ----------
df = pd.read_csv(DATA / "empatia_escala.csv")
df["submitdate"] = pd.to_datetime(df["submitdate"])
df["fase"] = np.where(df["submitdate"].dt.strftime("%Y-%m-%d") == "2026-04-21", "Pretest",
             np.where(df["submitdate"] >= "2026-06-20", "Postest", "Otro"))
df["sexo"] = df["sexo"].astype(str).str.strip().str.capitalize()

# ---------- 3. Puntuación según dirección ----------
def score_item(resp, d):
    if pd.isna(resp): return np.nan
    resp = int(resp)
    return (1 if resp == 1 else 0) if d == "+" else (1 if resp == 2 else 0)

scored = pd.DataFrame(index=df.index)
for i, v in enumerate(varlist, 1):
    scored[v] = df[v].apply(lambda r: score_item(r, directions[f"empatia_item{i}"]))
n_valid = scored.notna().sum(axis=1)
df["empatia_total"] = (scored.mean(axis=1) * n_items).round(2)   # prorrateo por faltantes
df = pd.concat([df, scored.add_prefix("sc_")], axis=1)

pre = df[df.fase == "Pretest"].copy()
post = df[df.fase == "Postest"].copy()
merged = pd.DataFrame({"pre": pre.set_index("codigo")["empatia_total"],
                       "post": post.set_index("codigo")["empatia_total"]})
merged = merged.sort_index()
merged["dif"] = merged["post"] - merged["pre"]
paired = merged.dropna(subset=["pre", "post"]).copy()
print("Pares:\n", merged.to_string())
print(f"Pretest n={len(pre)}, Postest n={len(post)}, Pares={len(paired)}")

# ---------- 4. Descriptivos ----------
def desc(x):
    x = pd.Series(x).dropna()
    return dict(n=len(x), M=x.mean(), DE=x.std(ddof=1), Mdn=x.median(),
                Min=x.min(), Max=x.max())
d_pre, d_post = desc(pre.empatia_total), desc(post.empatia_total)
d_pre_p, d_post_p, d_dif = desc(paired.pre), desc(paired.post), desc(paired.dif)

# ---------- 5. Fiabilidad ----------
def cronbach(mat):
    mat = mat.dropna(); k = mat.shape[1]
    return (k / (k - 1)) * (1 - mat.var(axis=0, ddof=1).sum() / mat.sum(axis=1).var(ddof=1))
sc_cols = [f"sc_{v}" for v in varlist]
alpha_all = cronbach(df[sc_cols])

# ---------- 6. Inferencial ----------
pre_v, post_v = paired.pre.values, paired.post.values
dif = post_v - pre_v
sw = stats.shapiro(dif)
tt = stats.ttest_rel(post_v, pre_v)
wx = stats.wilcoxon(post_v, pre_v)
dz = dif.mean() / dif.std(ddof=1)
se = dif.std(ddof=1) / np.sqrt(len(dif))
ci = (dif.mean() - stats.t.ppf(.975, len(dif) - 1) * se,
      dif.mean() + stats.t.ppf(.975, len(dif) - 1) * se)
print(f"\nShapiro W={sw[0]:.3f} p={sw[1]:.3f}")
print(f"t({len(dif)-1})={tt[0]:.3f} p={tt[1]:.4f}")
print(f"Wilcoxon W={wx[0]:.2f} p={wx[1]:.4f}  dz={dz:.3f}")
print(f"dif media={dif.mean():.3f} IC95=({ci[0]:.3f},{ci[1]:.3f})")

# ---------- 7. Cambio por ítem ----------
pre_i = pre.set_index("codigo")[sc_cols]; post_i = post.set_index("codigo")[sc_cols]
ids = paired.index; rows = []
for i, v in enumerate(varlist, 1):
    scv = f"sc_{v}"; pp = pre_i.loc[ids, scv]; qq = post_i.loc[ids, scv]
    m = pp.notna() & qq.notna()
    rows.append(dict(item=v, texto=labels[f"empatia_item{i}"],
        dir=directions[f"empatia_item{i}"], pre_prop=pp[m].mean(),
        post_prop=qq[m].mean(), cambio=qq[m].mean() - pp[m].mean(), n=int(m.sum())))
item_df = pd.DataFrame(rows)

# ---------- 8. Actividades / dosis ----------
act = pd.read_csv(DATA / "actividades.csv")
n_sessions = len(act)
codes = [c.replace("_asistio", "") for c in act.columns if c.endswith("_asistio")]
drows = []
for code in codes:
    a = act[f"{code}_asistio"]; p = act[f"{code}_participacion"]
    ps = [(pi if not pd.isna(pi) else 0) for ai, pi in zip(a, p) if ai == 1]
    drows.append(dict(codigo=code, asistio=int((a == 1).sum()),
        pct_asist=(a == 1).sum() / n_sessions,
        part_media=np.mean(ps) if ps else np.nan,
        dosis_total=float(np.nansum(ps))))
dose = pd.DataFrame(drows).set_index("codigo")
dm = paired.join(dose[["asistio", "pct_asist", "part_media", "dosis_total"]])
r_part = stats.pearsonr(dm.part_media, dm.dif)
r_dosis = stats.pearsonr(dm.dosis_total, dm.dif)
rs_dosis = stats.spearmanr(dm.dosis_total, dm.dif)
print(f"\npart-dif r={r_part[0]:.3f} p={r_part[1]:.3f}; dosis rho={rs_dosis[0]:.3f} p={rs_dosis[1]:.3f}")

# ---------- 9. Guardar ----------
results = dict(n_pre=len(pre), n_post=len(post), n_pairs=len(paired), n_sessions=n_sessions,
    desc_pre=d_pre, desc_post=d_post, desc_pre_p=d_pre_p, desc_post_p=d_post_p, desc_dif=d_dif,
    alpha_all=alpha_all, shapiro=dict(W=sw[0], p=sw[1]),
    ttest=dict(t=tt[0], df=len(dif) - 1, p=tt[1]), wilcoxon=dict(W=wx[0], p=wx[1]),
    cohen_dz=dz, mean_dif=dif.mean(), ci=list(ci),
    dose_corr=dict(part=list(r_part), dosis=list(r_dosis), dosis_spearman=list(rs_dosis)),
    sexo=pre.sexo.value_counts().to_dict())
def clean(o):
    if isinstance(o, dict): return {k: clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)): return [clean(v) for v in o]
    if isinstance(o, (np.floating, np.integer)): return float(o)
    if isinstance(o, float) and np.isnan(o): return None
    return o
json.dump(clean(results), open(RES / "results.json", "w"), indent=2, ensure_ascii=False)
merged.to_csv(RES / "emparejamiento.csv")
item_df.to_csv(RES / "items_cambio.csv", index=False)
dose.to_csv(RES / "dosis.csv")
dm.to_csv(RES / "dosis_cambio.csv")
print("\nResultados guardados en results/.")
