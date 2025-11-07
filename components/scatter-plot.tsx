"use client"
import { useMemo } from "react"
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
} from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getScatterPlotData, socioEconomicMetrics } from "@/lib/data-utils"
import type { DropoutData } from "@/lib/data-utils"

interface ScatterPlotProps {
  data: DropoutData[]
  xMetric: keyof DropoutData
  yMetric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec"
  onMetricChange: (metric: any) => void
  factorType?: "context" | "action"
}

// 🧠 Helper to compute a simple regression trendline (y = a + bx)
function calculateTrendLine(points: { x: number; y: number }[]) {
  const valid = points.filter((d) => d.x != null && d.y != null)
  if (valid.length < 2) return []

  const n = valid.length
  const sumX = valid.reduce((a, b) => a + b.x, 0)
  const sumY = valid.reduce((a, b) => a + b.y, 0)
  const sumXY = valid.reduce((a, b) => a + b.x * b.y, 0)
  const sumX2 = valid.reduce((a, b) => a + b.x * b.x, 0)

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX ** 2)
  const intercept = (sumY - slope * sumX) / n

  const sorted = [...valid].sort((a, b) => a.x - b.x)
  return sorted.map((d) => ({
    x: d.x,
    y: intercept + slope * d.x,
  }))
}

export default function ScatterPlot({
  data,
  xMetric,
  yMetric,
  onMetricChange,
  factorType = "context",
}: ScatterPlotProps) {
  const chartData = getScatterPlotData(data, xMetric, yMetric)
  const selectedMetricLabel =
    socioEconomicMetrics.find((m) => m.key === xMetric)?.label || "Factor"

  const filteredMetrics = socioEconomicMetrics.filter((m) => {
    if (factorType === "context") {
      return (
        m.category === "Education" ||
        m.category === "Infrastructure" ||
        m.category === "Health"
      )
    }
    return true
  })

  // 🟦 Compute regression line
  const trendLine = useMemo(() => calculateTrendLine(chartData), [chartData])

  // 📉 Compute correlation for quick insight text
  const correlation = useMemo(() => {
    const n = chartData.length
    if (n < 2) return 0
    const meanX = chartData.reduce((a, b) => a + b.x, 0) / n
    const meanY = chartData.reduce((a, b) => a + b.y, 0) / n
    const num = chartData.reduce((a, b) => a + (b.x - meanX) * (b.y - meanY), 0)
    const den = Math.sqrt(
      chartData.reduce((a, b) => a + (b.x - meanX) ** 2, 0) *
        chartData.reduce((a, b) => a + (b.y - meanY) ** 2, 0)
    )
    return den === 0 ? 0 : num / den
  }, [chartData])

  return (
    <Card className="bg-slate-800/50 border-slate-700/50 shadow-lg">
      <CardHeader>
        <div className="flex justify-between items-start gap-4">
          <div>
            <CardTitle className="text-lg text-emerald-400">
              Socio-Economic Relationship
            </CardTitle>
            <CardDescription className="text-slate-400">
              {factorType === "context"
                ? "Contextual"
                : "Actionable"} factors vs dropout rates
            </CardDescription>
          </div>
          <Select value={xMetric as string} onValueChange={onMetricChange}>
            <SelectTrigger className="w-56 bg-slate-700 border-slate-600 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              {filteredMetrics.map((metric) => (
                <SelectItem
                  key={metric.key}
                  value={metric.key}
                  className="text-white"
                >
                  {metric.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis
              dataKey="x"
              name={selectedMetricLabel}
              unit="%"
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8" }}
            />
            <YAxis
              dataKey="y"
              name="Dropout Rate"
              unit="%"
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8" }}
            />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #475569",
              }}
              labelStyle={{ color: "#f1f5f9" }}
              formatter={(value) => `${((value as number) * 100).toFixed(1)}%`}
            />

            {/* 🔹 Scatter Dots */}
            <Scatter
              name="Districts"
              data={chartData}
              fill="#10b981"
              stroke="#34d399"
              opacity={0.6}
            />

            {/* 🔹 Trend Line */}
            {trendLine.length > 0 && (
              <Line
                type="monotone"
                dataKey="y"
                data={trendLine}
                stroke="#60a5fa"
                strokeWidth={2}
                dot={false}
              />
            )}
          </ScatterChart>
        </ResponsiveContainer>

        {/* 🧠 Insight message */}
        <div className="mt-4 bg-slate-900/70 border border-slate-700 rounded-lg p-3 text-sm text-slate-300">
          <strong className="text-emerald-400">Insight:</strong>{" "}
          Districts with higher <em>{selectedMetricLabel}</em> tend to have{" "}
          {correlation < 0
            ? "lower"
            : correlation > 0
            ? "higher"
            : "no clear change in"}{" "}
          dropout rates{" "}
          {Math.abs(correlation) > 0.5
            ? "(strong relationship)"
            : Math.abs(correlation) > 0.25
            ? "(moderate relationship)"
            : "(weak relationship)"}.
        </div>
      </CardContent>
    </Card>
  )
}
