// Small dependency-free SVG line chart. data: [{ label, value }]
export default function LineChart({ data, unit = '', color = '#ff0000' }) {
  const W = 640, H = 240, P = { l: 44, r: 16, t: 16, b: 32 }
  if (data.length === 0) return null
  
  const vals = data.map((d) => d.value)
  let min = Math.min(...vals), max = Math.max(...vals)
  if (min === max) { min -= 1; max += 1 }
  const pad = (max - min) * 0.15
  min -= pad; max += pad
  
  const x = (i) => P.l + (data.length === 1 ? (W - P.l - P.r) / 2 : (i * (W - P.l - P.r)) / (data.length - 1))
  const y = (v) => P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b)
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join(' ')
  const ticks = [0, 1, 2, 3].map((i) => min + ((max - min) * i) / 3)
  const step = Math.ceil(data.length / 7)

  return (
    // Added a wrapper to give it the white card look from your screenshots
    <div style={{ 
      backgroundColor: '#ffffff', 
      borderRadius: '15px', 
      padding: '20px', 
      boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
      width: '100%',
      maxWidth: '700px'
    }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Line chart, ${data.length} entries`} style={{ width: '100%', height: 'auto' }}>
        
        {/* Y-Axis Grid Lines & Labels */}
        {ticks.map((t, i) => (
          <g key={i}>
            <line 
              x1={P.l} 
              x2={W - P.r} 
              y1={y(t)} 
              y2={y(t)} 
              stroke="#e0e0e0" // Lighter gray for subtle grid lines
              strokeDasharray={i ? '4 4' : ''} 
            />
            <text 
              x={P.l - 12} 
              y={y(t) + 4} 
              textAnchor="end" 
              fill="#666666" // Darker gray for readability
              fontSize="12"
              fontWeight="500"
            >
              {t.toFixed(1)}
            </text>
          </g>
        ))}

        {/* The Line */}
        {data.length > 1 && (
          <path 
            d={path} 
            fill="none" 
            stroke="#1a1a1a" // Dark theme color for the line
            strokeWidth="3" 
            strokeLinejoin="round" 
            strokeLinecap="round"
          />
        )}

        {/* Data Points & X-Axis Labels */}
        {data.map((d, i) => (
          <g key={i}>
            <circle 
              cx={x(i)} 
              cy={y(d.value)} 
              r="5.5" 
              fill={color} // Default is now red from BEEFIT theme
              stroke="#1a1a1a" 
              strokeWidth="2"
            >
              <title>{`${d.label}: ${d.value}${unit}`}</title>
            </circle>
            {i % step === 0 && (
              <text 
                x={x(i)} 
                y={H - 8} 
                textAnchor="middle" 
                fill="#1a1a1a" 
                fontSize="12" 
                fontWeight="600"
              >
                {d.label}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  )
}