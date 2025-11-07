"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getTopBottomDistricts } from "@/lib/data-utils"
import type { DropoutData } from "@/lib/data-utils"

interface TopBottomChartProps {
  data: DropoutData[]
  metric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec"
}

export default function TopBottomChart({ data, metric }: TopBottomChartProps) {
  const { top, bottom } = getTopBottomDistricts(data, metric, 8)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="bg-slate-800/50 border-slate-700/50 shadow-lg">
        <CardHeader>
          <CardTitle className="text-rose-400">Top 8 Highest Dropout Districts</CardTitle>
          <CardDescription className="text-slate-400">
            Most severe challenges - immediate intervention needed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={top} layout="vertical" margin={{ top: 5, right: 30, left: 150, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 11, fill: "#cbd5e1" }} />
              <Tooltip
                formatter={(value) => `${((value as number) * 100).toFixed(1)}%`}
                cursor={{ fill: "rgba(244, 63, 94, 0.1)" }}
                contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                labelStyle={{ color: "#f1f5f9" }}
              />
              <Bar dataKey="value" fill="#f87171" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="bg-slate-800/50 border-slate-700/50 shadow-lg">
        <CardHeader>
          <CardTitle className="text-emerald-400">Top 8 Best Performing Districts</CardTitle>
          <CardDescription className="text-slate-400">Excellent retention - model these approaches</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bottom} layout="vertical" margin={{ top: 5, right: 30, left: 150, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis type="number" stroke="#94a3b8" />
              <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 11, fill: "#cbd5e1" }} />
              <Tooltip
                formatter={(value) => `${((value as number) * 100).toFixed(1)}%`}
                cursor={{ fill: "rgba(16, 185, 129, 0.1)" }}
                contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                labelStyle={{ color: "#f1f5f9" }}
              />
              <Bar dataKey="value" fill="#34d399" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
