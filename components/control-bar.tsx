"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import type { DropoutData } from "@/lib/data-utils"

interface ControlBarProps {
  data: DropoutData[]
  selectedMetric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec"
  onMetricChange: (metric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec") => void
  selectedDistrict: DropoutData | null
  onDistrictChange: (district: DropoutData) => void
}

export default function ControlBar({
  data,
  selectedMetric,
  onMetricChange,
  selectedDistrict,
  onDistrictChange,
}: ControlBarProps) {
  return (
    <Card className="mb-8 bg-slate-800/60 border-slate-700/50 shadow-lg backdrop-blur-sm">
      <div className="p-6 flex flex-col md:flex-row gap-6">
        <div className="flex-1">
          <label className="text-sm font-semibold text-emerald-400 mb-2 block">Select Dropout Metric</label>
          <Select
            value={selectedMetric}
            onValueChange={(value) => onMetricChange(value as "Dropout_Rate_Sec" | "Dropout_Rate_HSec")}
          >
            <SelectTrigger className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600 transition-colors">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="Dropout_Rate_Sec" className="text-white">
                Primary → Secondary
              </SelectItem>
              <SelectItem value="Dropout_Rate_HSec" className="text-white">
                Secondary → Higher Secondary
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <label className="text-sm font-semibold text-amber-400 mb-2 block">Select District for Deep Dive</label>
          <Select
            value={selectedDistrict?.district || ""}
            onValueChange={(value) => {
              const district = data.find((d) => d.district === value)
              if (district) onDistrictChange(district)
            }}
          >
            <SelectTrigger className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600 transition-colors">
              <SelectValue placeholder="Choose a district..." />
            </SelectTrigger>
            <SelectContent className="max-h-80 bg-slate-800 border-slate-700">
              {data.map((district) => (
                <SelectItem key={district.district} value={district.district} className="text-white">
                  {district.district}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  )
}
