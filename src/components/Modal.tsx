import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { type ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** 默认标题栏的标题；与 header 二选一 */
  title?: string;
  children: ReactNode;
  /** 传入则完全替换默认标题栏（如朋友圈「取消 | 发表」） */
  header?: ReactNode;
  /** 内容区与顶栏的间距类名 */
  bodyClassName?: string;
}

export const Modal = ({ isOpen, onClose, title, children, header, bodyClassName = 'mt-0' }: ModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[101] mx-auto flex max-h-[92vh] w-full max-w-[390px] flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl md:left-1/2 md:right-auto md:-translate-x-1/2"
          >
            {header ?? (
              <div className="flex shrink-0 justify-between items-center px-6 pt-6 pb-4">
                <h3 className="text-2xl font-black font-headline tracking-tight">{title}</h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-10 h-10 bg-surface-container rounded-full flex items-center justify-center text-on-surface-variant active:scale-90 transition-transform"
                >
                  <X size={20} />
                </button>
              </div>
            )}
            <div className={`flex-1 overflow-y-auto no-scrollbar px-6 pb-8 ${bodyClassName}`}>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
