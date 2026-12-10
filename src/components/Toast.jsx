import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'

export default function Toast() {
  const toast = useUI((s) => s.toast)
  const setCartOpen = useUI((s) => s.setCartOpen)
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[70] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="glass pointer-events-auto flex items-center gap-4 rounded-full py-2.5 pl-5 pr-2.5 text-[13px] text-ink"
          >
            {toast.msg}
            <button onClick={() => setCartOpen(true)} className="rounded-full bg-gold-pale/70 px-3 py-1.5 text-[12px] text-gold-dark transition-colors">Ver carrito</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
