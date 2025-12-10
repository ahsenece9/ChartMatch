export interface ChartConfig {
  type: 
    | 'BarChart' 
    | 'LineChart' 
    | 'AreaChart' 
    | 'ScatterChart' 
    | 'PieChart' 
    | 'RadarChart' 
    | 'RadialBarChart' 
    | 'FunnelChart' 
    | 'ComposedChart'
    | 'StackedBarChart' // Logical type, renders as BarChart with stackId
    | 'StackedAreaChart'; // Logical type, renders as AreaChart with stackId
  xAxisKey: string;
  dataKeys: string[]; // For Y-axis or values
  title?: string;
  description?: string;
}

export interface AnalysisResult {
  identifiedChartType: string;
  isFeasible: boolean;
  feasibilityReason: string;
  generatedCharts: ChartConfig[];
}

export interface DataRow {
  [key: string]: string | number;
}
