export interface DropoutData {
  district: string
  Dropout_Rate_Sec: number
  Dropout_Rate_HSec: number
  Avg_PTR_district_23_24: number
  "%_Schools_Func_Toilets_23_24"?: number
  "%_Schools_Library_23_24"?: number
  "%_Schools_Electricity_23_24"?: number
  NFHS_Women_10_plus_School: number
  NFHS_Women_Literate: number
  NFHS_Female_Ever_Attended_School: number
  NFHS_Improved_Water: number
  NFHS_Improved_Sanitation: number
  NFHS_Electricity: number
  NFHS_Health_Insurance: number
}

export interface MetricOption {
  key: keyof DropoutData
  label: string
  category: string
}

export const socioEconomicMetrics: MetricOption[] = [
  { key: "NFHS_Women_10_plus_School", label: "Female Education (10+ years)", category: "Education" },
  { key: "NFHS_Improved_Sanitation", label: "Improved Sanitation Access", category: "Infrastructure" },
  { key: "NFHS_Improved_Water", label: "Improved Water Access", category: "Infrastructure" },
  { key: "NFHS_Electricity", label: "Electricity Access", category: "Infrastructure" },
  { key: "NFHS_Health_Insurance", label: "Health Insurance Coverage", category: "Health" },
  { key: "Avg_PTR_district_23_24", label: "Pupil-Teacher Ratio", category: "Action" },
  { key: "NFHS_Women_Literate", label: "Female Literacy Rate", category: "Education" },
]

export const calculateStats = (data: DropoutData[], metric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec") => {
  const values = data.map((d) => Math.max(0, d[metric]))
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  const max = Math.max(...values)
  const min = Math.min(...values)

  return { avg, max, min, values }
}

export const getTopBottomDistricts = (
  data: DropoutData[],
  metric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec",
  count = 10,
) => {
  const sorted = [...data].sort((a, b) => Math.max(0, b[metric]) - Math.max(0, a[metric]))
  return {
    top: sorted.slice(0, count).map((d) => ({ name: d.district, value: Math.max(0, d[metric]) })),
    bottom: sorted
      .slice(-count)
      .reverse()
      .map((d) => ({ name: d.district, value: Math.max(0, d[metric]) })),
  }
}

export const calculateCorrelation = (
  data: DropoutData[],
  metric1Key: keyof DropoutData,
  metric2Key: keyof DropoutData,
) => {
  const n = data.length
  const x = data.map((d) => d[metric1Key] as number)
  const y = data.map((d) => d[metric2Key] as number)

  const meanX = x.reduce((a, b) => a + b) / n
  const meanY = y.reduce((a, b) => a + b) / n

  let numerator = 0
  let sumSqX = 0
  let sumSqY = 0

  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX
    const dy = y[i] - meanY
    numerator += dx * dy
    sumSqX += dx * dx
    sumSqY += dy * dy
  }

  return numerator / Math.sqrt(sumSqX * sumSqY)
}

export const getScatterPlotData = (
  data: DropoutData[],
  xMetric: keyof DropoutData,
  yMetric: "Dropout_Rate_Sec" | "Dropout_Rate_HSec",
) => {
  return data
    .filter((d) => typeof d[xMetric] === "number" && typeof d[yMetric] === "number")
    .map((d) => ({
      x: d[xMetric] as number,
      y: Math.max(0, d[yMetric]),
      name: d.district,
    }))
    .sort((a, b) => a.x - b.x)
}

export const getPercentileRanks = (data: DropoutData[], district: DropoutData) => {
  const metrics = [
    { key: "NFHS_Women_10_plus_School", label: "Female Education" },
    { key: "NFHS_Improved_Sanitation", label: "Sanitation" },
    { key: "NFHS_Health_Insurance", label: "Health Insurance" },
    { key: "Avg_PTR_district_23_24", label: "Teacher Ratio", invert: true },
  ] as const

  return metrics.map(({ key, label, invert }) => {
    const values = data.map((d) => d[key] as number).sort((a, b) => a - b)
    const districtValue = district[key] as number
    let percentile = (values.filter((v) => v <= districtValue).length / values.length) * 100
    if (invert) percentile = 100 - percentile
    return { label, percentile: Math.round(percentile) }
  })
}
