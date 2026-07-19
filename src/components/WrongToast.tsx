import { motion, AnimatePresence } from 'framer-motion'

interface WrongToastProps {
  show: boolean
  message: string
}

export default function WrongToast({ show, message }: WrongToastProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          id="wrong-toast"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 left-1/2 z-50 rounded-2xl px-6 py-4 shadow-xl font-bold text-center"
          style={{
            transform: 'translateX(-50%)',
            background: '#ef4444',
            color: '#ffffff',
            fontSize: '1.3rem',
            maxWidth: '80vw',
          }}
          dir="auto"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
