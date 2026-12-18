# src/reliability/hybrid_reliability.py
import json
import os
import numpy as np

class SteamHybridReliabilityModel:
    def __init__(self, alpha=0.55, beta_complexity=0.25, beta_usage=0.20):
        self.alpha = alpha
        self.beta_c = beta_complexity
        self.beta_u = beta_usage

    def frestimate_musa_okumoto(self, t, lambda0, theta):
        return lambda0 / (lambda0 * theta * t + 1.0)

    def smerfs_goel_okumoto(self, t, a, b):
        return a * b * np.exp(-b * t)

    def predict_module(self, mod, t_hours=120, delta_t=24):
        l_log = self.frestimate_musa_okumoto(t_hours, mod["lambda0"], mod["theta"])
        l_est = self.smerfs_goel_okumoto(t_hours, mod["a"], mod["b"])
        factor = 1.0 + self.beta_c * mod["norm_complexity"] + self.beta_u * mod["usage_freq"]
        l_hybrid = (self.alpha * l_log + (1.0 - self.alpha) * l_est) * factor
        reliability = float(np.exp(-l_hybrid * delta_t))

        return {
            "module": mod["name"],
            "frestimate_intensity": round(float(l_log), 5),
            "smerfs_intensity": round(float(l_est), 5),
            "hybrid_intensity": round(float(l_hybrid), 5),
            "reliability_24h_pct": round(reliability * 100, 2),
            "risk": "BAJO" if reliability >= 0.95 else ("MEDIO" if reliability >= 0.88 else "MEDIO-ALTO")
        }

def main():
    os.makedirs("reports", exist_ok=True)
    steam_modules = [
        {"name": "binarySearchSteam.js", "lambda0": 0.08, "theta": 0.040, "a": 12, "b": 0.025, "norm_complexity": 0.45, "usage_freq": 0.95},
        {"name": "SteamCatalogService.js", "lambda0": 0.12, "theta": 0.032, "a": 16, "b": 0.021, "norm_complexity": 0.62, "usage_freq": 0.85},
        {"name": "HybridJasmine.js", "lambda0": 0.14, "theta": 0.030, "a": 18, "b": 0.020, "norm_complexity": 0.72, "usage_freq": 0.75},
        {"name": "ipogGenerator.js", "lambda0": 0.19, "theta": 0.025, "a": 24, "b": 0.018, "norm_complexity": 0.88, "usage_freq": 0.65}
    ]
    model = SteamHybridReliabilityModel()
    results = [model.predict_module(m) for m in steam_modules]

    with open("reports/reliability-predictions.json", "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)

    print("Predicción de confiabilidad por módulo generada: reports/reliability-predictions.json")

if __name__ == "__main__":
    main()