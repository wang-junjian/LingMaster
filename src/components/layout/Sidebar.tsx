import React from "react";
import type { Book, Unit } from "@/lib/types";
import { BOOK_COVER_CLASSES } from "@/lib/constants";
import { UI } from "@/lib/uiStrings";
import { ChevronDownIcon } from "@/components/ui/Icon";

interface SidebarProps {
  books: Book[];
  units: Unit[];
  selectedBook: number | null;
  selectedUnit: number | null;
  onOpenBookSelector: () => void;
  onSelectUnit: (unitId: number) => void;
}

export const Sidebar = React.memo(function Sidebar({
  books,
  units,
  selectedBook,
  selectedUnit,
  onOpenBookSelector,
  onSelectUnit,
}: SidebarProps) {
  const selectedBookName =
    books.find((b) => b.id === selectedBook)?.name ?? "";
  const bookIndex = books.findIndex((b) => b.id === selectedBook);

  return (
    <aside className="lg:col-span-3">
      <div className="sticky top-6">
        <button
          onClick={onOpenBookSelector}
          className="w-full mb-4 card-paper rounded-xl px-4 py-3 flex items-center gap-3 text-left cursor-pointer hover:shadow-lg transition-all"
          aria-label={UI.sidebar.currentBookAria(selectedBookName)}
        >
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-display font-bold text-white flex-shrink-0 ${
              BOOK_COVER_CLASSES[bookIndex >= 0 ? bookIndex % BOOK_COVER_CLASSES.length : 0]
            }`}
            aria-hidden="true"
          >
            {selectedBookName.slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-serif text-sm font-semibold text-[var(--ink)] truncate">
              {selectedBookName}
            </p>
            <p className="text-xs text-[var(--ink-faint)]">{UI.sidebar.switchBook}</p>
          </div>
          <ChevronDownIcon
            className="w-4 h-4 text-[var(--ink-faint)] flex-shrink-0"
            aria-hidden="true"
          />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="w-1 h-4 bg-[var(--terracotta)] rounded-full" aria-hidden="true" />
          <h2 className="font-serif text-base font-semibold text-[var(--ink-muted)]">
            {UI.sidebar.unitList}
          </h2>
        </div>

        <nav
          className="space-y-1 max-h-[calc(100vh-320px)] overflow-y-auto p-2"
          aria-label={UI.sidebar.bookNav}
        >
          <ul className="space-y-1">
            {units.map((unit) => (
              <li key={unit.id}>
                <button
                  onClick={() => onSelectUnit(unit.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all duration-200 cursor-pointer ${
                    selectedUnit === unit.id
                      ? "bg-[var(--terracotta-pale)] text-[var(--terracotta)] font-medium shadow-sm"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-soft)] hover:bg-[var(--paper-deep)]"
                  }`}
                  aria-current={selectedUnit === unit.id ? "page" : undefined}
                >
                  {unit.name}
                </button>
              </li>
            ))}
          </ul>
          {units.filter((u) => !u.isVirtual).length === 0 && (
            <p className="text-[var(--ink-faint)] text-sm px-4 py-3">
              {UI.sidebar.noUnits}
            </p>
          )}
        </nav>
      </div>
    </aside>
  );
});
