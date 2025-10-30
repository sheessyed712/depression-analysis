'use client';

import type { AnalysisResult } from '@/lib/types';
import { format } from 'date-fns';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

interface TrendsChartProps {
  data: AnalysisResult[];
}

export function TrendsChart({ data }: TrendsChartProps) {
  if (data.length === 0) {
    return (
      <Card className="border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50">
        <CardContent className="flex flex-col items-center justify-center h-72 text-center p-6">
          <div className="rounded-full bg-slate-100 dark:bg-slate-800 p-3 mb-4">
            <TrendingUp className="h-6 w-6 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-1">No data yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
            Your wellness score trends will appear here once you have multiple analyses.
          </p>
        </CardContent>
      </Card>
    );
  }

  const chartData = data.map(item => ({
    date: item.createdAt.toDate(),
    score: Math.round(item.score),
  })).reverse();

  return (
    <Card className="border-slate-200 dark:border-slate-700 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-blue-500" />
          Wellness Score Trends
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72 w-full">
          <ChartContainer
            config={{
              score: {
                label: "Score",
                color: "hsl(var(--primary))",
              },
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="fillScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(tick) => format(tick, 'MMM d')}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b' }}
                />
                <YAxis
                  domain={[0, 100]}
                  tickLine={false}
                  axisLine={false}
                  width={30}
                  tick={{ fill: '#64748b' }}
                />
                <Tooltip
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 2, strokeDasharray: "3 3" }}
                  content={<ChartTooltipContent indicator="line" />}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#fillScore)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}