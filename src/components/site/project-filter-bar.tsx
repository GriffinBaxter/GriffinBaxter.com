"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefCallback,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FaCheck, FaChevronDown, FaXmark } from "react-icons/fa6";
import type { ProjectType } from "../../models";
import type { TechGroup } from "../../tech-groups";
import { useDialogFocus } from "./use-dialog-focus";
import "./project-filter-bar.css";

export type ProjectSort = "activity" | "published";

type MenuId = "tech" | "sort";

interface OpenMenu {
  id: MenuId;
  modal: boolean;
}

interface Props {
  techGroups: TechGroup[];
  selectedTech: string[];
  selectedType: ProjectType | null;
  techCounts: Map<string, number>;
  sort: ProjectSort;
  resultCount: number;
  totalCount: number;
  onToggleTech: (slug: string) => void;
  onClearType: () => void;
  onClear: () => void;
  onSortChange: (sort: ProjectSort) => void;
}

interface FilterMenuProps {
  id: string;
  label: string;
  triggerLabel: string;
  mobileTriggerLabel: string;
  count: number;
  open: boolean;
  modal: boolean;
  align?: "left" | "right";
  onToggle: () => void;
  onClose: () => void;
  triggerRef: RefCallback<HTMLButtonElement>;
  children: ReactNode;
}

function FilterMenu({
  id,
  label,
  triggerLabel,
  mobileTriggerLabel,
  count,
  open,
  modal,
  align = "left",
  onToggle,
  onClose,
  triggerRef,
  children,
}: FilterMenuProps) {
  const active = open || count > 0;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useDialogFocus(open && modal, dialogRef, closeRef);

  const menuContent = (
    <>
      <div className="site-filter-menu__mobile-head">
        <span>{label}</span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close filters"
          className="site-filter-menu__close"
        >
          <FaXmark aria-hidden="true" />
        </button>
      </div>
      <div className="site-filter-menu__body">{children}</div>
      <div className="site-filter-menu__mobile-foot">
        <button
          type="button"
          onClick={onClose}
          className="site-filter-menu__done"
        >
          Done
        </button>
      </div>
    </>
  );

  const menuClassName = `site-filter-menu ${
    align === "right" ? "site-filter-menu--right" : ""
  }`;

  let overlay: ReactNode = null;
  if (open) {
    overlay = modal ? (
      createPortal(
        <>
          <div
            className="site-filter-backdrop"
            data-modal-backdrop=""
            aria-hidden="true"
            onClick={onClose}
          />
          <div
            ref={dialogRef}
            id={id}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            className={menuClassName}
          >
            {menuContent}
          </div>
        </>,
        document.body,
      )
    ) : (
      <>
        <div
          className="site-filter-backdrop"
          aria-hidden="true"
          onClick={onClose}
        />
        <div id={id} role="group" aria-label={label} className={menuClassName}>
          {menuContent}
        </div>
      </>
    );
  }

  return (
    <div className="site-filter-field">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={`site-filter-trigger ${active ? "is-active" : ""}`}
      >
        <span className="site-filter-trigger__label">
          <span className="site-filter-trigger__full">{triggerLabel}</span>
          <span className="site-filter-trigger__short">
            {mobileTriggerLabel}
          </span>
        </span>
        <span className="site-filter-trigger__meta">
          {count > 0 ? (
            <span className="site-filter-count">{count}</span>
          ) : null}
          <FaChevronDown
            className="site-filter-trigger__icon"
            aria-hidden="true"
          />
        </span>
      </button>

      {overlay}
    </div>
  );
}

interface CheckOptionProps {
  label: string;
  count: number;
  checked: boolean;
  disabled: boolean;
  dotClass?: string;
  onToggle: () => void;
}

function CheckOption({
  label,
  count,
  checked,
  disabled,
  dotClass,
  onToggle,
}: CheckOptionProps) {
  return (
    <label className={`site-filter-option ${disabled ? "is-disabled" : ""}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
      />
      {dotClass ? (
        <span aria-hidden="true" className={`site-filter-dot ${dotClass}`} />
      ) : null}
      <span className="site-filter-option__label">{label}</span>
      <span className="site-filter-option__count">{count}</span>
    </label>
  );
}

const sortOptions: {
  value: ProjectSort;
  label: string;
  description: string;
}[] = [
  {
    value: "activity",
    label: "Recently updated",
    description: "Latest activity first",
  },
  {
    value: "published",
    label: "Newest published",
    description: "Newest release first",
  },
];

interface SortOptionsProps {
  sort: ProjectSort;
  onChange: (sort: ProjectSort) => void;
}

function SortOptions({ sort, onChange }: SortOptionsProps) {
  const name = useId();

  return (
    <div className="site-filter-options">
      {sortOptions.map((option) => {
        const selected = sort === option.value;
        return (
          <label key={option.value} className="site-filter-option">
            <input
              type="radio"
              name={name}
              checked={selected}
              onChange={() => {
                onChange(option.value);
              }}
            />
            <span className="site-filter-option__stack">
              <span className="site-filter-option__label">{option.label}</span>
              <span className="site-filter-option__desc">
                {option.description}
              </span>
            </span>
            {selected ? (
              <FaCheck
                className="site-filter-option__check"
                aria-hidden="true"
              />
            ) : null}
          </label>
        );
      })}
    </div>
  );
}

interface ActiveChipProps {
  label: string;
  dotClass?: string;
  onRemove: () => void;
}

function ActiveChip({ label, dotClass, onRemove }: ActiveChipProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.span
      layout={!reduceMotion}
      className="site-filter-chip"
      initial={reduceMotion ? false : { opacity: 0, scale: 0.86, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.86 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      {dotClass ? (
        <span aria-hidden="true" className={`site-filter-dot ${dotClass}`} />
      ) : null}
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
      >
        <FaXmark aria-hidden="true" />
      </button>
    </motion.span>
  );
}

export default function SiteProjectFilterBar({
  techGroups,
  selectedTech,
  selectedType,
  techCounts,
  sort,
  resultCount,
  totalCount,
  onToggleTech,
  onClearType,
  onClear,
  onSortChange,
}: Props) {
  const [openMenu, setOpenMenu] = useState<OpenMenu | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<MenuId, HTMLButtonElement | null>>({
    tech: null,
    sort: null,
  });
  const baseId = useId();

  const hasFilters = selectedTech.length > 0 || selectedType !== null;
  const selectedTechGroups = techGroups.filter((group) =>
    selectedTech.includes(group.slug),
  );

  useEffect(() => {
    if (!openMenu) return;
    const current = openMenu.id;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (barRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest(".site-filter-menu")) {
        return;
      }
      setOpenMenu(null);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      triggerRefs.current[current]?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  const closeMenu = () => {
    if (openMenu) triggerRefs.current[openMenu.id]?.focus();
    setOpenMenu(null);
  };

  const toggleMenu = (menu: MenuId) => {
    setOpenMenu((current) =>
      current?.id === menu
        ? null
        : {
            id: menu,
            modal: window.matchMedia("(max-width: 700px)").matches,
          },
    );
  };

  const panelId = (menu: MenuId) => `${baseId}-${menu}`;
  const techMenuOpen = openMenu?.id === "tech";
  const sortMenuOpen = openMenu?.id === "sort";
  const menuModal = openMenu?.modal === true;
  const sortLabel = sort === "published" ? "Published" : "Activity";
  const countLabel = hasFilters
    ? `${String(resultCount)} of ${String(totalCount)}`
    : String(totalCount);
  const statusLabel = `${String(resultCount)} of ${String(
    totalCount,
  )} project${totalCount === 1 ? "" : "s"} shown.`;

  return (
    <div ref={barRef} className="site-rich-filters">
      <div className="site-rich-filters__row">
        <FilterMenu
          id={panelId("tech")}
          label="Tech filters"
          triggerLabel="Tech"
          mobileTriggerLabel="Tech"
          count={selectedTech.length}
          open={techMenuOpen}
          modal={techMenuOpen && menuModal}
          onToggle={() => {
            toggleMenu("tech");
          }}
          onClose={closeMenu}
          triggerRef={(node) => {
            triggerRefs.current.tech = node;
          }}
        >
          {techGroups.map((group) => {
            const count = techCounts.get(group.slug) ?? 0;
            const checked = selectedTech.includes(group.slug);
            return (
              <CheckOption
                key={group.slug}
                label={group.name}
                count={count}
                checked={checked}
                disabled={count === 0 && !checked}
                dotClass={group.dotClass}
                onToggle={() => {
                  onToggleTech(group.slug);
                }}
              />
            );
          })}
        </FilterMenu>

        <FilterMenu
          id={panelId("sort")}
          label="Sort projects"
          triggerLabel={`Sort: ${sortLabel}`}
          mobileTriggerLabel="Sort"
          count={0}
          open={sortMenuOpen}
          modal={sortMenuOpen && menuModal}
          align="right"
          onToggle={() => {
            toggleMenu("sort");
          }}
          onClose={closeMenu}
          triggerRef={(node) => {
            triggerRefs.current.sort = node;
          }}
        >
          <SortOptions sort={sort} onChange={onSortChange} />
        </FilterMenu>

        <p className="site-rich-result">
          <strong>{countLabel}</strong>{" "}
          {totalCount === 1 ? "project" : "projects"}
        </p>
      </div>

      {hasFilters ? (
        <div className="site-rich-active">
          <div className="site-rich-active__chips">
            <AnimatePresence initial={false}>
              {selectedTechGroups.map((group) => (
                <ActiveChip
                  key={`tech-${group.slug}`}
                  label={group.name}
                  dotClass={group.dotClass}
                  onRemove={() => {
                    onToggleTech(group.slug);
                  }}
                />
              ))}
              {selectedType ? (
                <ActiveChip
                  key={`type-${selectedType.slug}`}
                  label={selectedType.name}
                  onRemove={onClearType}
                />
              ) : null}
            </AnimatePresence>
          </div>
          <button
            type="button"
            className="site-clear-filters"
            onClick={onClear}
          >
            Clear all
          </button>
        </div>
      ) : null}

      <p
        className="site-sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {statusLabel}
      </p>
    </div>
  );
}
