"use client"

import { useState, useEffect } from "react"
import ControlBar from "@/components/control-bar"
import KpiCards from "@/components/kpi-cards"
import TopBottomChart from "@/components/top-bottom-chart"
import ScatterPlot from "@/components/scatter-plot"
import CorrelationHeatmap from "@/components/correlation-heatmap"
import ModelInsights from "@/components/ui/model-insights"
import DistrictDeepDive from "@/components/district-deep-dive"
import MapToggle from "@/components/map-toggle"
import type { DropoutData } from "@/lib/data-utils"

export default function DashboardPage() {
  const [data, setData] = useState<DropoutData[]>([])
  const [selectedMetric, setSelectedMetric] = useState<"Dropout_Rate_Sec" | "Dropout_Rate_HSec">("Dropout_Rate_Sec")
  const [selectedDistrict, setSelectedDistrict] = useState<DropoutData | null>(null)
  const [scatterMetric, setScatterMetric] = useState<"NFHS_Women_10_plus_School">("NFHS_Women_10_plus_School")
  const [factorType, setFactorType] = useState<"context" | "action">("context")

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch("/api/data")
        const json = await response.json()

        // ✅ The API returns an array, not { districts: [...] }
        setData(json || [])
        if (json?.length > 0) {
          setSelectedDistrict(json[0])
        }
      } catch (error) {
        console.error("Error loading data:", error)
      }
    }
    loadData()
  }, [])

  // 🧩 Generate district-specific narrative
  function getDistrictInsight(district: DropoutData, allData: DropoutData[]) {
    const nationalAvg =
      allData.reduce((sum, d) => sum + d.Dropout_Rate_Sec, 0) / allData.length

    const dropout = district.Dropout_Rate_Sec
    const higherDropout = dropout > nationalAvg + 0.05
    const lowerDropout = dropout < nationalAvg - 0.05

    const factors = []

    if (district.PTR && district.PTR > 35)
      factors.push("high pupil–teacher ratio")
    if (district.Early_Marriage && district.Early_Marriage > 25)
      factors.push("high early marriage prevalence")
    if (district.Teen_Pregnancy && district.Teen_Pregnancy > 10)
      factors.push("teen pregnancy concerns")
    if (district.Women_10_plus_School && district.Women_10_plus_School < 30)
      factors.push("low female education levels")
    if (district.Pct_Toilets && district.Pct_Toilets < 70)
      factors.push("poor school sanitation access")
    if (district.Pct_School_Elec && district.Pct_School_Elec < 80)
      factors.push("low school electrification coverage")

    // 🟢 Strengths
    const strengths = []
    if (district.Women_10_plus_School > 50)
      strengths.push("strong female education levels")
    if (district.Female_Literacy > 70)
      strengths.push("high female literacy")
    if (district.Pct_Toilets > 85)
      strengths.push("good school infrastructure")
    if (district.Pct_School_Elec > 90)
      strengths.push("excellent school electrification")

    // ✨ Craft custom narrative
    if (higherDropout) {
      return `${district.district} is experiencing significantly higher dropout rates than the national average. ${factors.length
          ? `Key contributing factors include ${factors.join(", ")}. `
          : ""
        }Targeted interventions focusing on ${factors.length ? factors[0] : "school engagement and resource access"
        } could help improve retention outcomes.`
    } else if (lowerDropout) {
      return `${district.district} has one of the lowest dropout rates in the country, performing better than the national average. ${strengths.length
          ? `This success is supported by ${strengths.join(", ")}. `
          : ""
        }Studying its practices can offer valuable insights for peer districts.`
    } else {
      return `${district.district} shows moderate dropout performance, roughly in line with national averages. ${factors.length
          ? `However, challenges like ${factors.join(
            ", "
          )} may still affect retention. `
          : ""
        }Continuous monitoring and local-level engagement could strengthen progress.`
    }
  }

  return (
    <div className="dark min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="container mx-auto px-4 py-12">
        <div className="mb-12">
          <h1 className="text-balance text-5xl md:text-6xl font-bold bg-gradient-to-r from-emerald-400 via-blue-400 to-amber-400 bg-clip-text text-transparent mb-4">
            Student Dropout Analysis Dashboard
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl">
            Evidence-based insights into student dropout rates and socio-economic factors across 591 Indian districts.
            Identify patterns, understand root causes, and take targeted action.
          </p>
        </div>

        {data.length > 0 && (
          <>
            <ControlBar
              data={data}
              selectedMetric={selectedMetric}
              onMetricChange={setSelectedMetric}
              selectedDistrict={selectedDistrict}
              onDistrictChange={setSelectedDistrict}
            />

            <div className="space-y-12">
              {/* TIER 1: National Overview */}
              <section className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold text-emerald-400 mb-2">National Overview</h2>
                  <p className="text-slate-400">Snapshot of student dropout rates and key performance metrics</p>
                </div>
                <KpiCards data={data} metric={selectedMetric} />

                <MapToggle data={data} metric={selectedMetric} />

                <TopBottomChart data={data} metric={selectedMetric} />

                <div className="key-takeaway">
                  <p className="text-sm font-bold text-emerald-300 mb-2">KEY INSIGHT:</p>
                  <p className="text-slate-200">
                    Districts with higher rates of female education consistently show significantly lower student
                    dropout rates. Female education is one of the strongest predictors of student retention across
                    Indian districts. This suggests that investing in girls' education creates a multiplier effect on
                    family engagement with schooling.
                  </p>
                </div>
              </section>

              {/* TIER 2: Core Relationships */}
              <section className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold text-amber-400 mb-2">Socio-Economic Relationships</h2>
                  <p className="text-slate-400">Explore the factors driving dropout rates</p>
                </div>

                <div className="flex gap-4 flex-wrap">
                  <button
                    onClick={() => setFactorType("context")}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all ${factorType === "context"
                        ? "bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/50"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700"
                      }`}
                  >
                    Long-term Context (NFHS)
                  </button>
                  <button
                    onClick={() => setFactorType("action")}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all ${factorType === "action"
                        ? "bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/50"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700"
                      }`}
                  >
                    In-School Action (UDISE)
                  </button>
                </div>

                <ScatterPlot
                  data={data}
                  xMetric={scatterMetric}
                  yMetric={selectedMetric}
                  onMetricChange={setScatterMetric}
                  factorType={factorType}
                />

                <div className="key-takeaway">
                  <p className="text-sm font-bold text-emerald-300 mb-2">WHAT THIS MEANS:</p>
                  <p className="text-slate-200">
                    {factorType === "context"
                      ? "Long-term socio-economic factors (education, infrastructure, health) shape educational outcomes over time. These aren't quick fixes—they reflect deep structural inequalities that require sustained, long-term policy attention."
                      : "In-school factors like teacher-student ratios and school facilities are actionable levers you can improve now. Better-resourced schools with adequate facilities and staffing show measurably better student retention rates."}
                  </p>
                </div>

                <CorrelationHeatmap data={data} metric={selectedMetric} factorType={factorType} />
                <ModelInsights />
              </section>

              {/* TIER 3: District Deep Dive */}
              {selectedDistrict && (
                <section>
                  <div className="mb-6">
                    <h2 className="text-3xl font-bold text-blue-400 mb-2">
                      District Profile: {selectedDistrict.district}
                    </h2>
                    <p className="text-slate-400">Percentile rankings and comparative metrics</p>
                  </div>
                  <DistrictDeepDive district={selectedDistrict} allData={data} />

                  <div className="key-takeaway mt-6">
                    <p className="text-sm font-bold text-emerald-300 mb-2">DISTRICT ANALYSIS:</p>
                    <p className="text-slate-200">
                      {getDistrictInsight(selectedDistrict, data)}
                    </p>

                  </div>
                </section>
              )}
            </div>
          </>
        )}

        <div className="mt-16 pt-8 border-t border-slate-800">
          <p className="text-xs text-slate-500 text-center">
            Data source: Student dropout rates and NFHS/UDISE indicators across 591 Indian districts. Use these insights
            to guide targeted interventions and policy decisions.
          </p>
        </div>
      </div>
    </div>
  )
}
