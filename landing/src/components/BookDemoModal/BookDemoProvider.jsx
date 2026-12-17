import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import BookDemoModal from './BookDemoModal.jsx';

const BookDemoContext = createContext(null);

/**
 * Wrap your app once. Every "Book A Demo" button anywhere in the tree can then call
 * `const { openDemo } = useBookDemo()` — a single modal instance is shared.
 */
export function BookDemoProvider({ children, onSubmit, topics }) {
  const [isOpen, setIsOpen] = useState(false);
  const openDemo = useCallback(() => setIsOpen(true), []);
  const closeDemo = useCallback(() => setIsOpen(false), []);
  const value = useMemo(() => ({ openDemo, closeDemo, isOpen }), [openDemo, closeDemo, isOpen]);
  return (
    <BookDemoContext.Provider value={value}>
      {children}
      <BookDemoModal isOpen={isOpen} onClose={closeDemo} onSubmit={onSubmit} topics={topics} />
    </BookDemoContext.Provider>
  );
}

export function useBookDemo() {
  const ctx = useContext(BookDemoContext);
  if (!ctx) throw new Error('useBookDemo() must be used inside <BookDemoProvider>.');
  return ctx;
}
