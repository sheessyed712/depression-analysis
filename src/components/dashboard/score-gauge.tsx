'use client';

import { RadialBar, RadialBarChart, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ScoreGaugeProps {
  score: number;
  previousScore?: number;
}

export function ScoreGauge({ score, previousScore }: ScoreGaugeProps) {
  const roundedScore = Math.round(score);
  
  // Determine color based on score
  const getScoreColor = (score: number) => {
    if (score > 80) return '#ef4444'; // red-500
    if (score > 60) return '#f59e0b'; // amber-500
    return '#10b981'; // green-500
  };
  
  const scoreColor = getScoreColor(roundedScore);
  
  // Calculate trend
  const getTrend = () => {
    if (previousScore === undefined) return null;
    if (score > previousScore) return 'up';
    if (score < previousScore) return 'down';
    return 'neutral';
  };
  
  const trend = getTrend();
  const trendPercentage = previousScore ? Math.abs(Math.round(((score - previousScore) / previousScore) * 100)) : 0;
  
  const data = [{
    name: 'score',
    value: roundedScore,
    fill: scoreColor
  }];

  return (
    <Card className="border-slate-200 dark:border-slate-700 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium text-slate-900 dark:text-slate-100 flex items-center justify-between">
          <span>Wellness Score</span>
          {trend && (
            <div className={`flex items-center gap-1 text-sm ${
              trend === 'up' ? 'text-green-500' : 
              trend === 'down' ? 'text-red-500' : 
              'text-slate-500'
            }`}>
              {trend === 'up' && <TrendingUp className="h-4 w-4" />}
              {trend === 'down' && <TrendingDown className="h-4 w-4" />}
              {trend === 'neutral' && <Minus className="h-4 w-4" />}
              <span>{trendPercentage}%</span>
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative h-56 w-56 mx-auto">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart 
              innerRadius="80%" 
              outerRadius="100%" 
              data={data} 
              startAngle={90} 
              endAngle={-270}
              barSize={18}
            >
              <PolarAngleAxis
                type="number"
                domain={[0, 100]}
                angleAxisId={0}
                tick={false}
              />
              <RadialBar
                background={{ fill: 'hsl(var(--muted))' }}
                dataKey="value"
                cornerRadius="50%"
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-5xl font-bold tracking-tighter" style={{ color: scoreColor }}>
              {roundedScore}
            </span>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/ 100</span>
          </div>
        </div>
        <div className="mt-4 flex justify-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-slate-600 dark:text-slate-400">Good</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span className="text-slate-600 dark:text-slate-400">Moderate</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-slate-600 dark:text-slate-400">Severe</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}