'use client';

import { RadialBar, RadialBarChart, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface ScoreGaugeProps {
  score: number;
}

export function ScoreGauge({ score }: ScoreGaugeProps) {
  const roundedScore = Math.round(score);
  const scoreColor = roundedScore > 80 ? 'hsl(var(--destructive))' : roundedScore > 60 ? 'hsl(var(--chart-4))' : 'hsl(var(--accent))';
  
  const data = [{
    name: 'score',
    value: roundedScore,
    fill: scoreColor
  }];

  return (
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
        <span className="text-sm font-medium text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}
