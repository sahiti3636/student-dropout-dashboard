"use client"

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getPercentileRanks } from "@/lib/data-utils"
import type { DropoutData } from "@/lib/data-utils"

interface DistrictDeepDiveProps {
  district: DropoutData
  allData: DropoutData[]
}

export default function DistrictDeepDive({ district, allData }: DistrictDeepDiveProps) {
  const percentiles = getPercentileRanks(allData, district)

  const scoreData = percentiles.map((p) => ({
    name: p.label,
    value: p.percentile,
    fullMark: 100,
  }))

  const metrics = [
    { label: "Female Education Rate", value: district.NFHS_Women_10_plus_School, unit: "%", color: "from-emerald-500" },
    { label: "Improved Sanitation", value: district.NFHS_Improved_Sanitation, unit: "%", color: "from-blue-500" },
    { label: "Health Insurance Coverage", value: district.NFHS_Health_Insurance, unit: "%", color: "from-amber-500" },
    { label: "Pupil-Teacher Ratio", value: district.Avg_PTR_district_23_24, unit: "", color: "from-rose-500" },
    { label: "Primary→Secondary Dropout", value: district.Dropout_Rate_Sec * 100, unit: "%", color: "from-rose-500" },
    {
      label: "Secondary→Higher Sec Dropout",
      value: district.Dropout_Rate_HSec * 100,
      unit: "%",
      color: "from-orange-500",
    },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="bg-slate-800/50 border-slate-700/50 shadow-lg">
        <CardHeader>
          <CardTitle className="text-sapphire-accent">Percentile Ranking Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <RadarChart data={scoreData}>
              <PolarGrid stroke="#475569" />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 11, fill: "#cbd5e1" }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#475569" />
              <Radar name="Percentile Rank" dataKey="value" stroke="#34d399" fill="#34d399" fillOpacity={0.6} />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="bg-slate-800/50 border-slate-700/50 shadow-lg">
        <CardHeader>
          <CardTitle className="text-amber-400">Key Metrics Scorecard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-5">
            {metrics.map((metric, index) => {
              const progressPercent = Math.min(100, (metric.value / 100) * 100)
              return (
                <div key={index} className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-slate-300">{metric.label}</span>
                    <span className="text-base font-bold text-white">
                      {metric.value.toFixed(1)}
                      {metric.unit}
                    </span>
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-3 overflow-hidden border border-slate-600/50">
                    <div
                      className={`bg-gradient-to-r ${metric.color} to-slate-400 h-3 rounded-full transition-all duration-300`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
