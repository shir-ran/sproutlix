import styles from './GrowthPlant.module.css'

const fruitPositions = [
  [105, 82], [151, 59], [176, 101], [81, 108], [137, 104], [163, 76],
  [191, 89], [115, 58], [94, 66], [150, 120], [115, 114], [173, 119],
] as const

function Blossom({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-3C-6-13-13-3-7 1c-5 5 2 11 7 6 5 5 12-1 7-6 6-4-1-14-7-4Z" fill="#fde2db" />
      <circle cy="1" r="2.8" fill="#e8a34f" />
    </g>
  )
}

export default function GrowthPlant({ completed, animate = false }: { completed: number; animate?: boolean }) {
  const stage = Math.min(completed, 6)
  const fruitCount = Math.min(completed - 3, fruitPositions.length)

  return (
    <div className={styles.stage} aria-hidden="true">
      <span className={styles.cloud} />
      <span className={styles.sun} />
      <div className={styles.hills} />
      <div className={styles.fence} />
      <div className={styles.lawn} />
      <svg key={completed} data-animate={animate || undefined} className={styles.illustration} viewBox="0 0 280 230" preserveAspectRatio="xMidYMax meet">
        <path d="M48 190q16-6 40-3h90q35-3 54 7l-15 16q-23 7-77 8-52-1-76-9Z" fill="#b47c56" />
        <path d="M48 190q19-10 49-9h80q35 0 55 13-39 9-93 8-52 0-91-12Z" fill="#d5a37a" />
        <path d="M70 191l8-1m130 6 6-1m-117 11 7 1m74 0 6-1" fill="none" stroke="#a06a49" strokeLinecap="round" strokeWidth="2" />
        {stage <= 1 && (
          <g>
            {stage === 1 && <path className={styles.draw} pathLength={1} d="M142 193q9 5 7 13m-9-10q-5 7-11 7" fill="none" stroke="#f5d9b1" strokeWidth="2" strokeLinecap="round" />}
            <path d="M129 184q9-8 19-2 1 10-10 13-8-2-9-11Z" fill="#945a3e" />
            <path d="M135 189q4-5 10-6" fill="none" stroke="#d39a68" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}
        {stage >= 1 && stage <= 3 && (
          <g>
            <path className={styles.draw} pathLength={1}
              d={stage === 1 ? 'M140 190q-5-17 3-29' : stage === 2 ? 'M140 190q9-31-3-58' : 'M140 190q7-41-3-81m5 52q15-18 28-22m-28 8q-14-21-28-25'}
              fill="none" stroke="#43865e" strokeWidth={stage + 1.5} strokeLinecap="round" />
            <g className={styles.unfurl}>
              {stage === 1 ? (
                <path d="M142 164q4-15 19-14-4 14-19 14Z" fill="#74a85f" />
              ) : (
                <>
                  <path d={stage === 2 ? 'M138 144q2-22 25-23-5 19-25 23Z' : 'M137 116q3-24 29-27-5 23-29 27Z'} fill="#79ae63" />
                  <path d={stage === 2 ? 'M139 149q-20 1-26-17 19-2 26 17Z' : 'M135 128q-18-2-28-26 22 0 28 26Z'} fill="#a0bf71" />
                  {stage === 3 && <>
                    <path d="M162 145q4-21 25-23-4 19-25 23Z" fill="#6fa461" />
                    <path d="M122 128q-22 6-35-10 22-7 35 10Z" fill="#81ae64" />
                  </>}
                </>
              )}
            </g>
          </g>
        )}
        {stage >= 4 && (
          <g>
            <path className={stage === 4 ? styles.draw : undefined} pathLength={1}
              d="M140 191q4-39 0-83m1 51q-20-24-43-35m44 27q25-24 45-34"
              fill="none" stroke="#936443" strokeWidth="9" strokeLinecap="round" />
            <g className={stage === 4 ? styles.canopy : undefined}>
              <path d="M66 109q-9-22 13-37 0-29 32-27 10-22 38-15 20-1 30 18 29 0 31 25 21 15 10 40-13 19-37 16-18 16-40 7-20 9-42-3-24 4-35-24Z" fill="#72a164" />
              <path d="M82 76q4-27 32-25 15-22 40-12 17-1 26 19 23 1 30 21-13-8-30 1-16-15-34-4-16-12-34 2-15-9-30-2Z" fill="#9bbd76" />
              <path d="M82 108q17 10 33-1 16 11 34 0 19 13 38 1 15 2 25-8" fill="none" stroke="#5d8e58" strokeWidth="3" strokeLinecap="round" />
            </g>
            {stage === 5 && (
              <g className={styles.bloom}>
                <Blossom x={89} y={91} /><Blossom x={117} y={62} /><Blossom x={151} y={48} />
                <Blossom x={176} y={78} /><Blossom x={198} y={100} /><Blossom x={132} y={107} />
              </g>
            )}
            {stage === 6 && fruitPositions.slice(0, fruitCount).map(([x, y], index) => (
              <g key={x + y * 280} transform={`translate(${x} ${y})`}>
                <g className={index === fruitCount - 1 || completed === 6 ? styles.apple : undefined}>
                  <path d="M0-3q-1-6 5-7-1 5-5 7Z" fill="#335f47" />
                  <path d="M0-3c-8-5-12 6-5 10 2 1 3 0 5 0s3 1 5 0c7-4 3-15-5-10Z" fill="#cb6756" />
                  <path d="M-5 0q-2 1-1 3" fill="none" stroke="#f1a89a" strokeWidth="1.4" strokeLinecap="round" />
                </g>
              </g>
            ))}
          </g>
        )}
        {animate && <path className={styles.glimmer} d="M220 55q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z" fill="#ebbb61" />}
      </svg>
    </div>
  )
}
