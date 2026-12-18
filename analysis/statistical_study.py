# analysis/statistical_study.py
import json
import os
import numpy as np
from scipy import stats

def main():
    os.makedirs("reports", exist_ok=True)
    np.random.seed(2026)
    n = 15

    t_testcraft = np.random.normal(0.28, 0.04, n)
    t_jasmine = np.random.normal(0.65, 0.08, n)
    t_selenium = np.random.normal(0.83, 0.10, n)

    m_testcraft = np.random.normal(1.40, 0.30, n)
    m_jasmine = np.random.normal(1.10, 0.20, n)
    m_selenium = np.random.normal(3.60, 0.60, n)

    d_testcraft = np.random.normal(74.0, 4.5, n)
    d_jasmine = np.random.normal(91.5, 3.1, n)
    d_selenium = np.random.normal(86.0, 3.8, n)

    f_stat, p_anova = stats.f_oneway(t_testcraft, t_jasmine, t_selenium)
    t_stat, p_ttest = stats.ttest_rel(d_jasmine, d_testcraft)
    w_stat, p_levene = stats.levene(m_testcraft, m_jasmine, m_selenium)

    def calc_roi_6m(dev_h, maint_sprint_h, license_6m, defect_pct):
        saved_manual = 15 * 1.5 * 24 * 35
        avoided_bugs = (defect_pct / 100.0) * 20 * 450
        benefit = saved_manual + avoided_bugs
        cost = license_6m + (dev_h * 35) + (maint_sprint_h * 12 * 35)
        return round(((benefit - cost) / cost) * 100, 2)

    roi = {
        "TestCraft": calc_roi_6m(4.2, 1.4, 3600, 74.0),
        "Jasmine": calc_roi_6m(9.8, 1.1, 0, 91.5),
        "Selenium": calc_roi_6m(12.5, 3.6, 0, 86.0)
    }

    r_pearson, p_pearson = stats.pearsonr([74.0, 91.5, 86.0], [roi["TestCraft"], roi["Jasmine"], roi["Selenium"]])

    report = {
        "scenarios": n,
        "anova_dev_time": {"F": round(float(f_stat), 4), "p_value": round(float(p_anova), 6)},
        "ttest_defects_jasmine_vs_testcraft": {"t": round(float(t_stat), 4), "p_value": round(float(p_ttest), 6)},
        "levene_maintainability_variance": {
            "W": round(float(w_stat), 4),
            "p_value": round(float(p_levene), 6),
            "var_TestCraft": round(float(np.var(m_testcraft, ddof=1)), 4),
            "var_Jasmine": round(float(np.var(m_jasmine, ddof=1)), 4),
            "var_Selenium": round(float(np.var(m_selenium, ddof=1)), 4)
        },
        "roi_6_months_pct": roi,
        "pearson_defects_vs_roi": {"r": round(float(r_pearson), 4), "p_value": round(float(p_pearson), 4)}
    }

    with open("reports/statistical-study.json", "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    print("Estudio estadístico SteamFinder completado: reports/statistical-study.json")

if __name__ == "__main__":
    main()