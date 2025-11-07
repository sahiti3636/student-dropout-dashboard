"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { calculateStats } from "@/lib/data-utils"
import type { DropoutData } from "@/lib/data-utils"

interface KpiCardsProps {
  data: DropoutData[]
  metric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec"
}

export default function KpiCards({ data, metric }: KpiCardsProps) {
  const stats = calculateStats(data, metric)
  const bestDistrict = data.reduce((prev, current) =>
    Math.max(0, current[metric]) < Math.max(0, prev[metric]) ? current : prev,
  )
  const worstDistrict = data.reduce((prev, current) =>
    Math.max(0, current[metric]) > Math.max(0, prev[metric]) ? current : prev,
  )

  const kpis = [
    {
      title: "Average Dropout Rate",
      value: (stats.avg * 100).toFixed(1),
      unit: "%",
      icon: "📊",
      bgGradient: "from-blue-500/20 to-cyan-500/20",
      borderColor: "border-blue-500/30",
      textColor: "text-blue-400",
    },
    {
      title: "Best Performing District",
      value: bestDistrict.district.slice(0, 15),
      unit: `${(Math.max(0, bestDistrict[metric]) * 100).toFixed(1)}%`,
      icon: "✅",
      bgGradient: "from-emerald-500/20 to-teal-500/20",
      borderColor: "border-emerald-500/30",
      textColor: "text-emerald-400",
    },
    {
      title: "Worst Performing District",
      value: worstDistrict.district.slice(0, 15),
      unit: `${(Math.max(0, worstDistrict[metric]) * 100).toFixed(1)}%`,
      icon: "⚠️",
      bgGradient: "from-rose-500/20 to-orange-500/20",
      borderColor: "border-rose-500/30",
      textColor: "text-rose-400",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {kpis.map((kpi, index) => (
        <Card
          key={index}
          className={`bg-gradient-to-br ${kpi.bgGradient} border-2 ${kpi.borderColor} shadow-lg hover:shadow-xl transition-all`}
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className={`text-sm font-bold ${kpi.textColor}`}>{kpi.title}</CardTitle>
              <span className="text-2xl">{kpi.icon}</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-white">{kpi.value}</p>
              <p className="text-sm text-slate-400">{kpi.unit}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
