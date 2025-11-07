"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { calculateCorrelation } from "@/lib/data-utils"
import type { DropoutData } from "@/lib/data-utils"

interface CorrelationHeatmapProps {
  data: DropoutData[]
  metric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec"
  factorType?: "context" | "action"
}

export default function CorrelationHeatmap({ data, metric, factorType = "context" }: CorrelationHeatmapProps) {
  const contextMetrics = [
    { key: "NFHS_Women_10_plus_School" as const, label: "Female Education" },
    { key: "NFHS_Improved_Sanitation" as const, label: "Sanitation" },
    { key: "NFHS_Health_Insurance" as const, label: "Health Insurance" },
    { key: "NFHS_Improved_Water" as const, label: "Improved Water" },
  ]

  const actionMetrics = [
    { key: "Avg_PTR_district_23_24" as const, label: "Pupil-Teacher Ratio" },
    { key: "%_Schools_Func_Toilets_23_24" as const, label: "Functional Toilets" },
    { key: "%_Schools_Library_23_24" as const, label: "School Libraries" },
    { key: "%_Schools_Electricity_23_24" as const, label: "School Electricity" },
  ]

  const metrics = [
    { key: metric as const, label: "Dropout Rate" },
    ...(factorType === "context" ? contextMetrics : actionMetrics),
  ]

  const getCorrelationColor = (value: number) => {
    if (value > 0.5) return "bg-rose-500"
    if (value > 0.3) return "bg-orange-500"
    if (value > 0) return "bg-yellow-500"
    if (value > -0.3) return "bg-slate-600"
    if (value > -0.5) return "bg-cyan-500"
    return "bg-emerald-500"
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700/50 shadow-lg">
      <CardHeader>
        <CardTitle className="text-amber-400">Correlation Matrix</CardTitle>
        <CardDescription className="text-slate-400">
          {factorType === "context" ? "Long-term socio-economic" : "In-school actionable"} factor relationships
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="p-2 text-left font-semibold text-slate-300 bg-slate-900" />
              {metrics.map((m) => (
                <th
                  key={m.key}
                  className="p-2 text-xs font-semibold text-slate-300 text-center min-w-[80px] bg-slate-900"
                >
                  {m.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {metrics.map((row) => (
              <tr key={row.key}>
                <td className="p-2 text-sm font-semibold text-slate-300 min-w-[120px] bg-slate-900">{row.label}</td>
                {metrics.map((col) => {
                  const correlation = calculateCorrelation(data, row.key, col.key)
                  return (
                    <td key={`${row.key}-${col.key}`} className="p-1">
                      <div
                        className={`${getCorrelationColor(correlation)} rounded p-2 text-center text-xs font-bold text-white h-8 flex items-center justify-center transition-all hover:opacity-80`}
                      >
                        {correlation.toFixed(2)}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}
