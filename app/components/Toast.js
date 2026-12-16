'use client';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const Ctx = createContext(null);
export const useToast = () => useContext(Ctx) || { toast: () => {}, confirm: async () => false };

const EASE = [0.16, 1, 0.3, 1];

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [ask, setAsk] = useState(null);
  const idRef = useRef(0);

  const dismiss = useCallback(id => setToasts(t => t.filter(x => x.id !== id)), []);
  const toast = useCallback((message, type = 'info', ms = 4200) => {
    const id = ++idRef.current;
    setToasts(t => [...t.slice(-3), { id, message, type }]);
    setTimeout(() => dismiss(id), ms);
  }, [dismiss]);
  const confirm = useCallback((message, opts = {}) => new Promise(resolve => setAsk({ message, opts, resolve })), []);
  const answer = v => { ask?.resolve(v); setAsk(null); };

  const api = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id} className={`toast ${t.type}`} initial={{ opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }} transition={{ duration: 0.32, ease: EASE }}>
              {t.type === 'ok' ? <CheckCircle2 size={18} /> : t.type === 'err' ? <AlertTriangle size={18} /> : <Info size={18} />}
              <span>{t.message}</span>
              <button type="button" onClick={() => dismiss(t.id)} aria-label="Fermer la notification"><X size={15} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {ask && (
          <motion.div className="modal ask" role="alertdialog" aria-modal="true" aria-labelledby="ask-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); answer(false); } }}>
            <div className="modal-back" onClick={() => answer(false)} aria-hidden="true" />
            <motion.div className="confirm" initial={{ opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.97 }} transition={{ duration: 0.32, ease: EASE }}>
              <div className={`confirm-ico${ask.opts.danger ? ' danger' : ''}`}><AlertTriangle size={22} /></div>
              <h3 id="ask-title">{ask.opts.title || 'Confirmer'}</h3>
              <p>{ask.message}</p>
              <div className="confirm-actions">
                <button type="button" className="btn btn-ghost sm" onClick={() => answer(false)}>{ask.opts.cancel || 'Annuler'}</button>
                <button type="button" className={`btn sm${ask.opts.danger ? ' btn-danger' : ''}`} onClick={() => answer(true)} autoFocus>{ask.opts.ok || 'Confirmer'}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
