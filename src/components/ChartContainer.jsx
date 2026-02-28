import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  ScatterChart, Scatter, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const CHART_COLORS = ['#2d5a4a', '#c45c3c', '#d4a853', '#8ba888', '#a0522d', '#6b8e7d', '#d98a5c']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--bg-card)] border border-[var(--border-medium)] rounded-xl px-4 py-3 shadow-editorial">
        <p className="text-[var(--text-primary)] font-display font-semibold text-sm mb-2">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-[var(--text-secondary)]">{entry.name}:</span>
            <span className="text-[var(--text-primary)] font-mono font-semibold">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

function ChartContainer({ type, data }) {
  if (!data) return null

  const axisStyle = { tick: { fontSize: 11, fill: '#8c8377' }, stroke: 'rgba(61, 54, 48, 0.08)' }
  const gridStyle = { strokeDasharray: '4 4', stroke: 'rgba(61, 54, 48, 0.08)' }

  // Bar Chart
  if (type === 'bar') {
    let chartData = [], seriesKeys = []
    const xKey = data.xKey || 'name'
    if (data.data && Array.isArray(data.data)) {
      chartData = data.data
      seriesKeys = [data.yKey || 'value']
    } else if (data.x_labels && data.series) {
      chartData = data.x_labels.map((label, i) => {
        const point = { name: label }
        Object.entries(data.series).forEach(([key, values]) => { point[key] = values[i] })
        return point
      })
      seriesKeys = Object.keys(data.series)
    }
    return (
      <div className="mt-6 pt-6 border-t border-[var(--border-subtle)]">
        <div className="bg-[var(--bg-secondary)]/50 rounded-xl p-4 -mx-2" style={{ minHeight: '300px' }}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid {...gridStyle} vertical={false} />
              <XAxis dataKey={xKey} {...axisStyle} axisLine={false} tickLine={false} />
              <YAxis {...axisStyle} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              {seriesKeys.length > 1 && <Legend />}
              {seriesKeys.map((key, i) => (
                <Bar key={key} dataKey={key} fill={CHART_COLORS[i % CHART_COLORS.length]} radius={[6, 6, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  // Line Chart
  if (type === 'line') {
    let chartData = [], seriesKeys = []
    if (data.x_labels && data.series) {
      chartData = data.x_labels.map((label, i) => {
        const point = { name: label }
        Object.entries(data.series).forEach(([key, values]) => { point[key] = values[i] })
        return point
      })
      seriesKeys = Object.keys(data.series)
    }
    return (
      <div className="mt-6 pt-6 border-t border-[var(--border-subtle)]">
        <div className="bg-[var(--bg-secondary)]/50 rounded-xl p-4 -mx-2" style={{ minHeight: '300px' }}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid {...gridStyle} vertical={false} />
              <XAxis dataKey="name" {...axisStyle} axisLine={false} tickLine={false} />
              <YAxis {...axisStyle} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {seriesKeys.map((key, i) => (
                <Line key={key} type="monotone" dataKey={key} stroke={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={2.5} dot={{ r: 4 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  // Pie Chart
  if (type === 'pie') {
    let chartData = []
    if (data.labels && data.values) {
      chartData = data.labels.map((label, i) => ({ name: label, value: data.values[i] }))
    } else if (data.data) {
      chartData = data.data.map(item => ({ name: item[data.nameKey || 'name'], value: item[data.valueKey || 'value'] }))
    }
    return (
      <div className="mt-6 pt-6 border-t border-[var(--border-subtle)]">
        <div className="bg-[var(--bg-secondary)]/50 rounded-xl p-4 -mx-2" style={{ minHeight: '300px' }}>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={3} dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} stroke="#ffffff" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  // Scatter Chart
  if (type === 'scatter') {
    const chartData = data.x?.map((x, i) => ({ x, y: data.y[i], name: data.labels?.[i] || `Point ${i + 1}` })) || []
    return (
      <div className="mt-6 pt-6 border-t border-[var(--border-subtle)]">
        <div className="bg-[var(--bg-secondary)]/50 rounded-xl p-4 -mx-2" style={{ minHeight: '300px' }}>
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid {...gridStyle} />
              <XAxis type="number" dataKey="x" name={data.x_title || 'X'} {...axisStyle} axisLine={false} />
              <YAxis type="number" dataKey="y" name={data.y_title || 'Y'} {...axisStyle} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Scatter name="Data Points" data={chartData} fill={CHART_COLORS[0]} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  return <p className="text-[var(--text-muted)] text-sm">Unsupported chart type: {type}</p>
}

export default ChartContainer
