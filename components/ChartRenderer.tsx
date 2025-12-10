import React from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, ScatterChart, Scatter,
  PieChart, Pie, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  RadialBarChart, RadialBar,
  FunnelChart, Funnel, LabelList,
  ComposedChart
} from 'recharts';
import { ChartConfig, DataRow } from '../types';

interface ChartRendererProps {
  config: ChartConfig;
  data: DataRow[];
}

const COLORS = [
  '#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', 
  '#06b6d4', '#f97316', '#84cc16', '#14b8a6', '#6366f1'
];

export const ChartRenderer: React.FC<ChartRendererProps> = ({ config, data }) => {
  
  // Custom Axis with rotation to prevent overlap
  const renderXAxis = (dataKey: string) => (
    <XAxis 
      dataKey={dataKey} 
      angle={-45} 
      textAnchor="end" 
      height={80} 
      interval="preserveStartEnd"
      tick={{ fontSize: 11, fill: '#64748b' }}
      tickMargin={10}
      axisLine={{ stroke: '#cbd5e1' }}
      tickLine={{ stroke: '#cbd5e1' }}
    />
  );

  // Clean Legend with limited height and scroll to prevent layout breakage
  const renderLegend = () => (
    <Legend 
      wrapperStyle={{ 
        paddingTop: '20px',
        maxHeight: '120px', 
        overflowY: 'auto'
      }} 
      iconType="circle"
    />
  );

  // Common Props
  const commonProps = {
    data: data,
    margin: { top: 20, right: 30, left: 20, bottom: 20 }
  };

  // Shared Grid Component - lighter color, horizontal only
  const Grid = () => (
    <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
  );

  const renderChart = () => {
    switch (config.type) {
      case 'BarChart':
      case 'StackedBarChart':
        return (
          <BarChart {...commonProps}>
            <Grid />
            {renderXAxis(config.xAxisKey)}
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={{ stroke: '#cbd5e1' }} />
            <Tooltip 
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
            />
            {renderLegend()}
            {config.dataKeys.map((key, index) => (
              <Bar 
                key={key} 
                dataKey={key} 
                stackId={config.type === 'StackedBarChart' ? 'a' : undefined}
                fill={COLORS[index % COLORS.length]} 
                radius={config.type === 'StackedBarChart' ? [0,0,0,0] : [4, 4, 0, 0]} 
              />
            ))}
          </BarChart>
        );
      case 'LineChart':
        return (
          <LineChart {...commonProps}>
            <Grid />
            {renderXAxis(config.xAxisKey)}
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={{ stroke: '#cbd5e1' }} />
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            {renderLegend()}
            {config.dataKeys.map((key, index) => (
              <Line 
                key={key} 
                type="monotone" 
                dataKey={key} 
                stroke={COLORS[index % COLORS.length]} 
                strokeWidth={3} 
                dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            ))}
          </LineChart>
        );
      case 'AreaChart':
      case 'StackedAreaChart':
        return (
          <AreaChart {...commonProps}>
            <Grid />
            {renderXAxis(config.xAxisKey)}
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={{ stroke: '#cbd5e1' }} />
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            {renderLegend()}
            {config.dataKeys.map((key, index) => (
              <Area 
                key={key} 
                type="monotone" 
                dataKey={key} 
                stackId={config.type === 'StackedAreaChart' ? '1' : undefined}
                fill={COLORS[index % COLORS.length]} 
                stroke={COLORS[index % COLORS.length]} 
                fillOpacity={0.4} 
              />
            ))}
          </AreaChart>
        );
      case 'ComposedChart':
        return (
          <ComposedChart {...commonProps}>
            <Grid />
            {renderXAxis(config.xAxisKey)}
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={{ stroke: '#cbd5e1' }} />
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            {renderLegend()}
            {config.dataKeys.map((key, index) => {
               if (index === 0) {
                 return <Bar key={key} dataKey={key} fill={COLORS[index]} radius={[4, 4, 0, 0]} />;
               }
               return <Line key={key} type="monotone" dataKey={key} stroke={COLORS[index % COLORS.length]} strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />;
            })}
          </ComposedChart>
        );
      case 'ScatterChart':
        return (
          <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
            <XAxis 
              dataKey={config.xAxisKey} 
              type="category" 
              name={config.xAxisKey} 
              angle={-45}
              textAnchor="end"
              height={80}
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={{ stroke: '#cbd5e1' }} 
              tickLine={{ stroke: '#cbd5e1' }}
            />
            <YAxis 
              type="number" 
              dataKey={config.dataKeys[0]} 
              name={config.dataKeys[0]} 
              tick={{ fontSize: 11, fill: '#64748b' }} 
              axisLine={{ stroke: '#cbd5e1' }} 
              tickLine={{ stroke: '#cbd5e1' }}
            />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            {renderLegend()}
            <Scatter name={config.title || "Veri"} data={data} fill={COLORS[0]} />
          </ScatterChart>
        );
      case 'PieChart':
        return (
          <PieChart margin={{ top: 20, right: 0, left: 0, bottom: 20 }}>
             <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
             {renderLegend()}
            <Pie
              data={data}
              dataKey={config.dataKeys[0]}
              nameKey={config.xAxisKey}
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={60}
              paddingAngle={2}
              fill="#8884d8"
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                if (percent < 0.05) return null;
                const RADIAN = Math.PI / 180;
                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                const y = cy + radius * Math.sin(-midAngle * RADIAN);
                return (
                  <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={10}>
                    {`${(percent * 100).toFixed(0)}%`}
                  </text>
                );
              }}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={1} />
              ))}
            </Pie>
          </PieChart>
        );
      case 'RadarChart':
        return (
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid opacity={0.4} stroke="#cbd5e1" />
            <PolarAngleAxis dataKey={config.xAxisKey} tick={{ fontSize: 10, fill: '#64748b' }} />
            <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            {renderLegend()}
            {config.dataKeys.map((key, index) => (
              <Radar
                key={key}
                name={key}
                dataKey={key}
                stroke={COLORS[index % COLORS.length]}
                fill={COLORS[index % COLORS.length]}
                fillOpacity={0.4}
              />
            ))}
          </RadarChart>
        );
      case 'RadialBarChart':
        return (
          <RadialBarChart 
            cx="50%" 
            cy="50%" 
            innerRadius="20%" 
            outerRadius="90%" 
            barSize={15} 
            data={data}
            startAngle={90}
            endAngle={-270}
          >
            <RadialBar
              background
              dataKey={config.dataKeys[0]}
              cornerRadius={6}
            >
              {data.map((entry, index) => (
                 <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </RadialBar>
            {/* Removed Legend to prevent black dot artifacts on dense data */}
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          </RadialBarChart>
        );
      case 'FunnelChart':
        return (
          <FunnelChart>
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Funnel
              dataKey={config.dataKeys[0]}
              nameKey={config.xAxisKey}
              data={data}
              isAnimationActive
            >
              <LabelList position="inside" fill="#fff" stroke="none" dataKey={config.xAxisKey} />
              {data.map((entry, index) => (
                 <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Funnel>
          </FunnelChart>
        );
      default:
        return <div className="text-red-500 p-4">Desteklenmeyen grafik türü: {config.type}</div>;
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      <div className="mb-4 flex-shrink-0">
        <h3 className="text-lg font-bold text-slate-800">{config.title || config.type}</h3>
        {config.description && <p className="text-sm text-slate-500 line-clamp-2">{config.description}</p>}
      </div>
      <div className="flex-grow w-full min-h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
