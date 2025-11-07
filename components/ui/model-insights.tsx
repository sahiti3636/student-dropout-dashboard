"use client"
import { useEffect, useState } from "react"

export default function ModelInsights() {
  const [corr, setCorr] = useState<{ "Readable Name": string; Correlation: number; Effect: string }[]>([])
  const [importance, setImportance] = useState<{ "Readable Name": string; Importance: number }[]>([])
  const [summary, setSummary] = useState<string>("")

  useEffect(() => {
    async function loadData() {
      const [cRes, iRes, sRes] = await Promise.all([
        fetch("/api/insights/correlation"),
        fetch("/api/insights/importance"),
        fetch("/api/insights/summary"),
      ])
      const corrData = await cRes.json()
      const impData = await iRes.json()
      const summaryText = await sRes.text()

      setCorr(corrData)
      setImportance(impData)
      setSummary(summaryText)
    }
    loadData()
  }, [])

  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-amber-400 mb-2">
          Model-Driven Insights
        </h2>
        <p className="text-slate-400">
          Feature-level insights derived from correlation analysis and Random Forest importance.
        </p>
      </div>

      {/* Correlation factors */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 shadow">
        <h3 className="text-xl font-semibold text-emerald-400 mb-4">
          Correlation with Dropout Rate
        </h3>
        {corr.map((item) => (
          <div key={item["Readable Name"]} className="flex justify-between items-center py-2 border-b border-slate-800 last:border-0">
            <span className="text-slate-200">{item["Readable Name"]}</span>
            <span className={item.Effect === "High Dropout Factors" ? "text-rose-400" : "text-emerald-400"}>
              {item.Correlation.toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      {/* Random Forest Importance */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 shadow">
        <h3 className="text-xl font-semibold text-blue-400 mb-4">
          Random Forest Feature Importance
        </h3>
        {importance
          .sort((a, b) => b.Importance - a.Importance)
          .map((item) => (
            <div key={item["Readable Name"]} className="flex justify-between items-center py-2">
              <span className="text-slate-200">{item["Readable Name"]}</span>
              <div className="flex items-center gap-2 w-1/2">
                <div
                  className="h-2 bg-gradient-to-r from-blue-400 to-emerald-400 rounded-full"
                  style={{ width: `${item.Importance * 100}%`, minWidth: "5%" }}
                ></div>
                <span className="text-slate-400 text-sm">{(item.Importance * 100).toFixed(1)}%</span>
              </div>
            </div>
          ))}
      </div>

      {/* Summary Insight */}
      <div className="bg-gradient-to-r from-emerald-500/10 to-blue-500/10 border border-emerald-400/30 rounded-lg p-6 text-slate-200">
        <h3 className="text-lg font-bold text-emerald-300 mb-2">🧠 Insight Summary</h3>
        <pre className="whitespace-pre-wrap text-slate-300 text-sm">{summary}</pre>
      </div>
    </section>
  )
}
