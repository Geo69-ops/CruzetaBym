import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../store/ui'

export default function Toast() {
  const toast = useUI((s) => s.toast)
  const setCartOpen = useUI((s) => s.setCartOpen)
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[70] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="pointer-events-auto flex items-center gap-4 rounded-sub bg-ink px-5 py-3 text-[13px] text-cream shadow-xl">
            {toast.msg}
            <button onClick={() => setCartOpen(true)} className="text-brass underline-offset-4 hover:underline">Ver carrito</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
