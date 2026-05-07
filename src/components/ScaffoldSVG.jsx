import styles from './ScaffoldSVG.module.css'

export default function ScaffoldSVG() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 440 400"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Animated 3D bone scaffold lattice"
      >
        {/* Background grid dots */}
        <g opacity="0.22">
          {[80,160,240,320,400].map(x =>
            [80,160,240,320].map(y => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill="#0ecfae"/>
            ))
          )}
        </g>
        {/* Front horizontal struts */}
        <line x1="100" y1="120" x2="220" y2="120" className={styles.strutBright}/>
        <line x1="220" y1="120" x2="340" y2="120" className={styles.strut}/>
        <line x1="100" y1="200" x2="220" y2="200" className={styles.strutBright}/>
        <line x1="220" y1="200" x2="340" y2="200" className={styles.strut}/>
        <line x1="100" y1="280" x2="220" y2="280" className={styles.strut}/>
        <line x1="220" y1="280" x2="340" y2="280" className={styles.strut}/>
        {/* Vertical struts */}
        <line x1="100" y1="120" x2="100" y2="280" className={styles.strutBright}/>
        <line x1="220" y1="120" x2="220" y2="280" className={styles.strutBright}/>
        <line x1="340" y1="120" x2="340" y2="280" className={styles.strut}/>
        {/* Internal diagonals */}
        <line x1="100" y1="120" x2="220" y2="200" className={styles.strut} opacity="0.5"/>
        <line x1="220" y1="120" x2="340" y2="200" className={styles.strut} opacity="0.3"/>
        <line x1="100" y1="200" x2="220" y2="280" className={styles.strut} opacity="0.5"/>
        <line x1="220" y1="200" x2="340" y2="280" className={styles.strut} opacity="0.3"/>
        {/* Depth lines */}
        {[[100,120,60,80],[220,120,180,80],[340,120,300,80],
          [100,280,60,240],[220,280,180,240],[340,280,300,240]].map(([x1,y1,x2,y2],i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={styles.strut} opacity="0.35"/>
        ))}
        <line x1="60" y1="80" x2="180" y2="80"  className={styles.strut} opacity="0.38"/>
        <line x1="180" y1="80" x2="300" y2="80" className={styles.strut} opacity="0.28"/>
        <line x1="60" y1="80"  x2="60"  y2="240" className={styles.strut} opacity="0.3"/>
        <line x1="180" y1="80" x2="180" y2="240" className={styles.strut} opacity="0.32"/>
        <line x1="300" y1="80" x2="300" y2="240" className={styles.strut} opacity="0.22"/>
        <line x1="60" y1="240" x2="180" y2="240" className={styles.strut} opacity="0.28"/>
        <line x1="180" y1="240" x2="300" y2="240" className={styles.strut} opacity="0.22"/>
        {/* Front nodes */}
        <circle cx="100" cy="120" r="4.5" className={styles.node}/>
        <circle cx="220" cy="120" r="5.5" className={styles.node} opacity="0.95"/>
        <circle cx="340" cy="120" r="3.5" className={styles.nodeDim}/>
        <circle cx="100" cy="200" r="5"   className={styles.node}/>
        <circle cx="220" cy="200" r="6"   className={styles.node} opacity="0.9"/>
        <circle cx="340" cy="200" r="3.5" className={styles.nodeDim}/>
        <circle cx="100" cy="280" r="4"   className={styles.nodeDim}/>
        <circle cx="220" cy="280" r="4.5" className={styles.nodeDim}/>
        <circle cx="340" cy="280" r="3"   className={styles.nodeDim}/>
        {/* Depth nodes */}
        <circle cx="60" cy="80"  r="3"   className={styles.nodeDim}/>
        <circle cx="180" cy="80" r="3.5" className={styles.nodeDim}/>
        <circle cx="300" cy="80" r="2.5" fill="rgba(14,207,174,0.22)"/>
        <circle cx="60" cy="240"  r="2.5" fill="rgba(14,207,174,0.2)"/>
        <circle cx="180" cy="240" r="3"  className={styles.nodeDim}/>
        <circle cx="300" cy="240" r="2"  fill="rgba(14,207,174,0.14)"/>
        {/* Pore highlight */}
        <rect x="108" y="128" width="103" height="63" rx="4"
          fill="rgba(14,207,174,0.04)" stroke="rgba(14,207,174,0.22)" strokeWidth="0.8" strokeDasharray="4,3"/>
        <text x="145" y="174" fontFamily="JetBrains Mono,monospace" fontSize="9" fill="rgba(14,207,174,0.55)" textAnchor="middle">pore ⌀ 480μm</text>
        {/* VF annotation */}
        <line x1="68" y1="310" x2="340" y2="310" stroke="rgba(14,207,174,0.2)" strokeWidth="0.8"/>
        <text x="200" y="328" fontFamily="JetBrains Mono,monospace" fontSize="8" fill="rgba(14,207,174,0.45)" textAnchor="middle">VF = 0.32 · Gibson-Ashby validated</text>
        {/* Data tags */}
        <DataTag x={350} y={95}  label="E_eff" value="4.21" unit="GPa" opacity={1}/>
        <DataTag x={350} y={155} label="porosity" value="68.4%" unit=""  opacity={0.8}/>
        <DataTag x={350} y={215} label="σ_UCS"  value="2.87" unit="MPa" opacity={0.6}/>
      </svg>
    </div>
  )
}

function DataTag({ x, y, label, value, unit, opacity }) {
  return (
    <g transform={`translate(${x},${y})`} opacity={opacity}>
      <rect width="76" height="44" rx="6"
        fill={`rgba(14,207,174,${0.08 * opacity})`}
        stroke={`rgba(14,207,174,${0.28 * opacity})`}
        strokeWidth="0.8"/>
      <text x="8" y="16" fontFamily="JetBrains Mono,monospace" fontSize="8" fill="rgba(14,207,174,0.6)">{label}</text>
      <text x="8" y="33" fontFamily="JetBrains Mono,monospace" fontSize="13" fill="#0ecfae" fontWeight="500">{value}</text>
      {unit && <text x="46" y="37" fontFamily="JetBrains Mono,monospace" fontSize="8" fill="rgba(14,207,174,0.5)">{unit}</text>}
    </g>
  )
}
