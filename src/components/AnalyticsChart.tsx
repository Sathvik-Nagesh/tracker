import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { type DailyEntry, calculatePoints } from '../utils/points';

interface AnalyticsChartProps {
  entries: DailyEntry[];
  customTasks?: any[];
}

export function AnalyticsChart({ entries, customTasks = [] }: AnalyticsChartProps) {
  if (!entries || entries.length === 0) {
    return (
      <div className="brutalist-border p-4 bg-surface mt-6 text-center text-gray-400 text-sm">
        NOT ENOUGH DATA FOR ANALYTICS.
      </div>
    );
  }

  // Sort entries chronologically
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));

  let cumulativePoints = 0;
  const chartData = sorted.map(entry => {
    // We do a simplified points calculation per day for the chart
    // A perfect calculation would require passing the running streak up to that day
    const pointsToday = calculatePoints(entry, sorted, 0, customTasks); // Approximation without streak
    cumulativePoints += pointsToday;
    
    return {
      date: format(parseISO(entry.date), 'MMM dd'),
      points: cumulativePoints,
      daily: pointsToday
    };
  });

  return (
    <div className="brutalist-border p-4 bg-surface mt-6">
      <h2 className="text-sm font-bold uppercase tracking-widest text-green-neon mb-4">Point Progression</h2>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="var(--text)" 
              fontSize={10} 
              tickMargin={10}
              tick={{fill: 'var(--text)', opacity: 0.5}}
              axisLine={{stroke: 'var(--border)'}}
              tickLine={false}
            />
            <YAxis 
              stroke="var(--text)" 
              fontSize={10}
              tick={{fill: 'var(--text)', opacity: 0.5}}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--bg)', border: '2px solid var(--border)', borderRadius: 0 }}
              itemStyle={{ color: 'var(--neon-green)', fontWeight: 'bold' }}
              labelStyle={{ color: 'var(--text)', fontSize: '12px' }}
            />
            <Line 
              type="stepAfter" 
              dataKey="points" 
              stroke="var(--neon-green)" 
              strokeWidth={2} 
              dot={false}
              activeDot={{ r: 6, fill: 'var(--bg)', stroke: 'var(--neon-green)', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
