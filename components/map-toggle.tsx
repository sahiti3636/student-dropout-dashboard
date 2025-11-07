"use client"

import { useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import type { DropoutData } from "@/lib/data-utils"

interface MapToggleProps {
  data: DropoutData[]
  metric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec"
}

export default function MapToggle({ data, metric }: MapToggleProps) {
  const [mapView, setMapView] = useState<"dropout" | "education">("dropout")

  const topDistricts = [...data]
    .sort((a, b) => Math.max(0, b[metric]) - Math.max(0, a[metric]))
    .slice(0, 15)
    .map((d) => ({
      name: d.district.slice(0, 10),
      dropout: Math.max(0, d[metric]) * 100,
      education: d.NFHS_Women_10_plus_School,
    }))

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <button
          onClick={() => setMapView("dropout")}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            mapView === "dropout" ? "bg-rose-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
          }`}
        >
          Dropout Rate Map
        </button>
        <button
          onClick={() => setMapView("education")}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            mapView === "education" ? "bg-emerald-500 text-slate-900" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
          }`}
        >
          Female Education Map
        </button>
      </div>

      <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700/50">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topDistricts}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip
              contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
              labelStyle={{ color: "#f1f5f9" }}
            />
            <Legend />
            {mapView === "dropout" ? (
              <Bar dataKey="dropout" fill="#f87171" name="Dropout Rate (%)" />
            ) : (
              <Bar dataKey="education" fill="#34d399" name="Female Education (%)" />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
