import { motion } from 'framer-motion'

interface ProgressBarProps {
  currentIndex: number
  totalItems: number
}

export default function ProgressBar({ currentIndex, totalItems }: ProgressBarProps) {
  return (
    <div id="progress-bar-container" className="flex items-center gap-3 flex-shrink-0">
      <div
        id="progress-bar-track"
        className="flex-1 rounded-full h-3"
        style={{ background: '#bbf7d0' }}
      >
        <motion.div
          id="progress-bar-fill"
          className="h-3 rounded-full"
          style={{ background: '#16a34a' }}
          animate={{ width: `${(currentIndex / totalItems) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
      <span id="progress-counter" className="text-sm font-black" style={{ color: '#15803d' }}>
        {currentIndex + 1}/{totalItems}
      </span>
    </div>
  )
}
