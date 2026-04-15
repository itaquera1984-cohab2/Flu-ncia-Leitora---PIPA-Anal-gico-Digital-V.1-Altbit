import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ChartData } from '../types';

interface EvolutionChartProps {
  data: ChartData[];
  iflGrowth?: string;
}

export const EvolutionChart: React.FC<EvolutionChartProps> = ({ data, iflGrowth }) => {
  const chartData = data.length > 0 ? data : [{ name: 'Sem dados', value: 1, color: '#e5e7eb' }];

  return (
    <div className="h-64 w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
            stroke="none"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          
          {/* Center Text using SVG for perfect alignment */}
          <text 
            x="50%" 
            y="50%" 
            dy={-4}
            textAnchor="middle" 
            dominantBaseline="central" 
            style={{ 
              fontFamily: 'sans-serif', 
              fontSize: '24px', 
              fontWeight: 'bold', 
              fill: parseFloat(iflGrowth || "0") > 0 
                ? '#10b981' // emerald-500 (matches user reference #10b981)
                : parseFloat(iflGrowth || "0") < 0 
                  ? '#dc2626' // red-600
                  : '#eab308', // yellow-500
              cursor: 'help'
            }}
          >
            <title>
              {parseFloat(iflGrowth || "0") > 0 
                ? "Crescimento acumulado" 
                : parseFloat(iflGrowth || "0") < 0 
                  ? "Redução acumulada" 
                  : "Índice mantido"}
            </title>
            {parseFloat(iflGrowth || "0") === 0 ? (
              `0%`
            ) : (
              `${parseFloat(iflGrowth || "0") > 0 ? '+' : ''}${iflGrowth}%`
            )}
          </text>
          
          <Tooltip 
             contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
             formatter={(value: number) => [value, 'Alunos']}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '10px', fontWeight: 600, paddingTop: '10px' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
