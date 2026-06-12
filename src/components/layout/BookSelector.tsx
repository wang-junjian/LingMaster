import { useEffect, useRef } from "react";
import type { Book } from "@/lib/types";
import { BOOK_COVER_CLASSES } from "@/lib/constants";
import { UI } from "@/lib/uiStrings";
import { CloseIcon, CheckIcon } from "@/components/ui/Icon";

interface BookSelectorProps {
  books: Book[];
  selectedBook: number | null;
  onSelect: (bookId: number) => void;
  onClose: () => void;
}

export function BookSelector({
  books,
  selectedBook,
  onSelect,
  onClose,
}: BookSelectorProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Focus trap and initial focus
  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={UI.bookSelector.title}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[var(--ink)]/40 backdrop-blur-sm" />

      {/* Modal Content */}
      <div
        ref={dialogRef}
        className="relative bg-[var(--paper-warm)] rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3
            id="book-selector-title"
            className="font-serif text-xl font-bold text-[var(--ink)]"
          >
            {UI.bookSelector.title}
          </h3>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink)] hover:bg-[var(--paper-deep)] transition-all cursor-pointer outline-none focus:outline-none focus:ring-0"
            aria-label={UI.bookSelector.close}
          >
            <CloseIcon />
          </button>
        </div>

        {/* Book Grid */}
        <div
          className="grid grid-cols-4 gap-4"
          role="radiogroup"
          aria-labelledby="book-selector-title"
        >
          {books.map((book, index) => (
            <button
              key={book.id}
              onClick={() => onSelect(book.id)}
              role="radio"
              aria-checked={selectedBook === book.id}
              className={`relative rounded-xl overflow-hidden transition-all duration-200 cursor-pointer group ${
                selectedBook === book.id
                  ? "ring-2 ring-[var(--terracotta)] ring-offset-2 ring-offset-[var(--paper-warm)] scale-105 shadow-lg"
                  : "hover:scale-105 shadow-md"
              }`}
            >
              <div
                className={`${BOOK_COVER_CLASSES[index % BOOK_COVER_CLASSES.length]} aspect-[3/4] flex flex-col items-center justify-center p-3`}
              >
                <span className="font-display text-xl text-white/90 leading-tight">
                  {book.name.split(" ")[0]}
                </span>
                <span className="text-[11px] text-white/70 mt-1 font-medium text-center leading-tight">
                  {book.name.split(" ").slice(1).join(" ") || book.name}
                </span>
              </div>
              {selectedBook === book.id && (
                <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-[var(--terracotta)] rounded-full flex items-center justify-center">
                  <CheckIcon />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
