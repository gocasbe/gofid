"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { MonthlyTransactionData } from "@/services/adminStat.api";

type Props = {
  transactions: MonthlyTransactionData[]
}

export const description = "Nombre de transactions par jour"

const chartConfig = {
  transactions: {
    label: "Transactions",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

export function ChartAreaTransactions({ transactions }: Props) {
  const [timeRange, setTimeRange] = React.useState("90d")

  const filteredData = React.useMemo(() => {
    const grouped: Record<string, number> = {}

    transactions.forEach((tx) => {
      const dateObj = new Date(tx.created_at)
      const key = dateObj.toISOString().split("T")[0] // format YYYY-MM-DD
      grouped[key] = (grouped[key] || 0) + 1
    })

    const allDatesSorted = Object.entries(grouped)
      .map(([date, count]) => ({ date, transactions: count }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    const referenceDate = new Date("2024-06-30")
    let days = 90
    if (timeRange === "30d") days = 30
    if (timeRange === "7d") days = 7
    const cutoffDate = new Date(referenceDate)
    cutoffDate.setDate(cutoffDate.getDate() - days)

    return allDatesSorted.filter(({ date }) => new Date(date) >= cutoffDate)
  }, [transactions, timeRange])

  return (
    <Card className="pt-0">
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1">
          <CardTitle>Transactions</CardTitle>
          <CardDescription>
            Nombre total de transactions sur les {timeRange}
          </CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger
            className="hidden w-[160px] rounded-lg sm:ml-auto sm:flex"
            aria-label="Filtre de durée"
          >
            <SelectValue placeholder="Derniers 3 mois" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="90d">90 derniers jours</SelectItem>
            <SelectItem value="30d">30 derniers jours</SelectItem>
            <SelectItem value="7d">7 derniers jours</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillTransactions" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-transactions)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-transactions)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "short",
                })
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value: string | number | Date) =>
                    new Date(value).toLocaleDateString("fr-FR", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })
                  }
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="transactions"
              type="monotone"
              fill="url(#fillTransactions)"
              stroke="var(--color-transactions)"
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}












// import React, { useMemo, useState } from 'react';
// import { transformTransactionsToHourlyChartData } from '@/components/dashboard/admin/TransformTransactionsToHourlyChartData';
// import { MonthlyTransactionData } from '@/services/adminStat.api';
// import {colors} from '@/utils/colors';
// import {
//   LineChart, Line, XAxis, YAxis, CartesianGrid,
//   Tooltip, ResponsiveContainer, Legend
// } from 'recharts';

// const getCurrentYear = () => new Date().getFullYear();

// type Props = {
//   transactions: MonthlyTransactionData[];
// };

// const TransactionPerHourChart: React.FC<Props> = ({ transactions }) => {
//   const [filter, setFilter] = useState<'hour' | 'day' | 'month' | 'year'>('hour');
//   const [year, setYear] = useState(getCurrentYear());

//   const chartData = useMemo(() => {
//     if (filter === 'hour') {
//       return transformTransactionsToHourlyChartData(transactions, year);
//     }
//     // Tu pourras ajouter les autres variantes ici : par jour, mois, etc.
//     return [];
//   }, [transactions, filter, year]);

//   const days = Object.keys(chartData[0] || {}).filter((key) => key !== 'hour');

//   // Calcul du min (hors zéro et undefined)
//   const minValue = useMemo(() => {
//     let min = Infinity;
//     chartData.forEach(row => {
//       days.forEach(day => {
//         const value = row[day];
//         if (typeof value === 'number' && value < min) {
//           min = value;
//         }
//       });
//     });
//     // Si pas de données, on retourne 0
//     return min === Infinity ? 0 : min;
//   }, [chartData, days]);

//   return (
//     <div className="w-full h-[500px] p-4 bg-white rounded-xl shadow-md">
//       <div className="flex items-center justify-between mb-4">
//         <h2 className="text-xl font-semibold" style={{ color: colors.orange }}>
//           Statistiques des transactions par {filter} – {year}
//         </h2>
//         <div className="flex gap-2">
//           <select
//             value={filter}
//             onChange={(e) => setFilter(e.target.value as any)}
//             className="border px-2 py-1 rounded"
//           >
//             <option value="hour">Heure</option>
//             <option value="day">Jour</option>
//             <option value="month">Mois</option>
//             <option value="year">Année</option>
//           </select>
//           <select
//             value={year}
//             onChange={(e) => setYear(parseInt(e.target.value))}
//             className="border px-2 py-1 rounded"
//           >
//             {[getCurrentYear() - 1, getCurrentYear(), getCurrentYear() + 1].map((y) => (
//               <option key={y} value={y}>{y}</option>
//             ))}
//           </select>
//         </div>
//       </div>

//       <ResponsiveContainer>
//         <LineChart data={chartData}>
//           <CartesianGrid strokeDasharray="3 3" />
//           <XAxis dataKey="hour" />
//           <YAxis domain={[minValue, 'auto']} />
//           <Tooltip />
//           <Legend />
//           {days.map((day, i) => (
//             <Line
//               key={day}
//               type="monotone"
//               dataKey={day}
//               stroke={i === 0 ? colors.orange : `hsl(${(i * 47) % 360}, 70%, 50%)`}
//               strokeWidth={2}
//               dot={false}
//             />
//           ))}
//         </LineChart>
//       </ResponsiveContainer>
//     </div>
//   );
// };

// export default TransactionPerHourChart;
