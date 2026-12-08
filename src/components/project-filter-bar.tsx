"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FaCheck, FaChevronDown, FaXmark } from "react-icons/fa6";
import type { ProjectType } from "../models";
import type { TechGroup } from "../tech-groups";

export type ProjectSort = "activity" | "published";

type MenuId = "tech" | "type" | "sort";

interface Props {
  techGroups: TechGroup[];
  types: ProjectType[];
  selectedTech: string[];
  selectedTypes: string[];
  techCounts: Map<string, number>;
  typeCounts: Map<string, number>;
  sort: ProjectSort;
  resultCount: number;
  totalCount: number;
  onToggleTech: (slug: string) => void;
  onToggleType: (slug: string) => void;
  onClear: () => void;
  onSortChange: (sort: ProjectSort) => void;
}

const triggerBase =
  "inline-flex h-10 min-w-0 items-center justify-between gap-2 rounded-field border px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const triggerTone = (active: boolean) =>
  active
    ? "border-primary/40 bg-primary/5 text-primary"
    : "border-base-300 bg-base-100 text-base-content hover:border-base-content/30";

const countBadgeClasses =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-content";

interface FilterMenuProps {
  id: string;
  label: string;
  triggerLabel: string;
  mobileTriggerLabel: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  triggerRef: (node: HTMLButtonElement | null) => void;
  wrapperClassName?: string;
  triggerClassName?: string;
  align?: "left" | "right";
  children: ReactNode;
}

function FilterMenu({
  id,
  label,
  triggerLabel,
  mobileTriggerLabel,
  count,
  open,
  onToggle,
  onClose,
  triggerRef,
  wrapperClassName = "",
  triggerClassName = "",
  align = "left",
  children,
}: FilterMenuProps) {
  const shouldReduceMotion = useReducedMotion();
  const active = open || count > 0;

  return (
    <div className={`relative min-w-0 ${wrapperClassName}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={`${triggerBase} ${triggerTone(active)} ${triggerClassName}`}
      >
        <span className="truncate">
          <span className="sm:hidden">{mobileTriggerLabel}</span>
          <span className="hidden sm:inline">{triggerLabel}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {count > 0 ? (
            <span className={countBadgeClasses}>{count}</span>
          ) : null}
          <FaChevronDown
            className={`size-3 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open ? (
        <>
          <div
            role="presentation"
            className="fixed inset-0 z-40 bg-neutral/40 sm:hidden"
            onClick={onClose}
          />
          <motion.div
            id={id}
            role="group"
            aria-label={label}
            className={`absolute top-full z-50 mt-2 w-72 overflow-hidden rounded-box border border-base-300/70 bg-base-100 shadow-2xl max-sm:fixed max-sm:inset-x-0 max-sm:top-auto max-sm:bottom-0 max-sm:mt-0 max-sm:w-full max-sm:rounded-t-box max-sm:rounded-b-none ${
              align === "right" ? "right-0" : "left-0"
            }`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <div className="flex items-center justify-between border-b border-base-300/60 px-4 py-3 sm:hidden">
              <span className="text-sm font-semibold">{label}</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex size-8 items-center justify-center rounded-field text-base-content/60 transition-colors hover:bg-base-200 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <FaXmark className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2">{children}</div>

            <div className="border-t border-base-300/60 p-3 sm:hidden">
              <button
                type="button"
                onClick={onClose}
                className="h-10 w-full rounded-field bg-primary text-sm font-semibold text-primary-content transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Done
              </button>
            </div>
          </motion.div>
        </>
      ) : null}
    </div>
  );
}

interface OptionProps {
  label: string;
  count: number;
  checked: boolean;
  disabled: boolean;
  dotClass?: string;
  onToggle: () => void;
}

function FilterOption({
  label,
  count,
  checked,
  disabled,
  dotClass,
  onToggle,
}: OptionProps) {
  return (
    <label
      className={`flex items-center gap-3 rounded-field px-3 py-2 text-sm transition-colors ${
        disabled
          ? "cursor-not-allowed opacity-40"
          : "cursor-pointer hover:bg-base-200/70"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
        className="size-4 shrink-0 accent-primary"
      />
      {dotClass ? (
        <span
          aria-hidden="true"
          className={`size-2.5 shrink-0 rounded-full ${dotClass}`}
        />
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="text-xs text-base-content/50 tabular-nums">{count}</span>
    </label>
  );
}

interface TechOptionsProps {
  groups: TechGroup[];
  selected: string[];
  counts: Map<string, number>;
  onToggle: (slug: string) => void;
}

function TechOptions({ groups, selected, counts, onToggle }: TechOptionsProps) {
  return (
    <div className="flex flex-col">
      {groups.map((group) => {
        const count = counts.get(group.slug) ?? 0;
        const checked = selected.includes(group.slug);

        return (
          <FilterOption
            key={group.slug}
            label={group.name}
            count={count}
            checked={checked}
            disabled={count === 0 && !checked}
            dotClass={group.dotClass}
            onToggle={() => {
              onToggle(group.slug);
            }}
          />
        );
      })}
    </div>
  );
}

interface TypeOptionsProps {
  types: ProjectType[];
  selected: string[];
  counts: Map<string, number>;
  onToggle: (slug: string) => void;
}

function TypeOptions({ types, selected, counts, onToggle }: TypeOptionsProps) {
  return (
    <div className="flex flex-col">
      {types.map((type) => {
        const count = counts.get(type.slug) ?? 0;
        const checked = selected.includes(type.slug);

        return (
          <FilterOption
            key={type.slug}
            label={type.name}
            count={count}
            checked={checked}
            disabled={count === 0 && !checked}
            onToggle={() => {
              onToggle(type.slug);
            }}
          />
        );
      })}
    </div>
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
    <div className="flex flex-col">
      {sortOptions.map((option) => {
        const selected = sort === option.value;

        return (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-3 rounded-field px-3 py-2 text-sm transition-colors hover:bg-base-200/70"
          >
            <input
              type="radio"
              name={name}
              checked={selected}
              onChange={() => {
                onChange(option.value);
              }}
              className="size-4 shrink-0 accent-primary"
            />
            <span className="min-w-0 flex-1">
              <span
                className={`block ${
                  selected ? "font-semibold text-base-content" : ""
                }`}
              >
                {option.label}
              </span>
              <span className="block text-xs text-base-content/50">
                {option.description}
              </span>
            </span>
            {selected ? (
              <FaCheck
                className="size-3 shrink-0 text-primary"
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
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.span
      layout
      initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.15 }}
      className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-selector border border-base-300 bg-base-200/70 pr-1 pl-2.5 text-xs font-medium whitespace-nowrap text-base-content"
    >
      {dotClass ? (
        <span
          aria-hidden="true"
          className={`size-2 shrink-0 rounded-full ${dotClass}`}
        />
      ) : null}
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="ml-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-base-content/50 transition-colors hover:bg-base-300 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
      >
        <FaXmark className="size-3" aria-hidden="true" />
      </button>
    </motion.span>
  );
}

interface ResultCountProps {
  resultCount: number;
  totalCount: number;
  hasFilters: boolean;
  className?: string;
}

function ResultCount({
  resultCount,
  totalCount,
  hasFilters,
  className = "",
}: ResultCountProps) {
  const count = hasFilters
    ? `${String(resultCount)} of ${String(totalCount)}`
    : String(totalCount);

  return (
    <p
      className={`shrink-0 text-sm whitespace-nowrap text-base-content/60 ${className}`}
    >
      <span className="font-semibold text-base-content">{count}</span>{" "}
      {totalCount === 1 ? "project" : "projects"}
    </p>
  );
}

export default function ProjectFilterBar({
  techGroups,
  types,
  selectedTech,
  selectedTypes,
  techCounts,
  typeCounts,
  sort,
  resultCount,
  totalCount,
  onToggleTech,
  onToggleType,
  onClear,
  onSortChange,
}: Props) {
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<MenuId, HTMLButtonElement | null>>({
    tech: null,
    type: null,
    sort: null,
  });
  const baseId = useId();

  const hasFilters = selectedTech.length > 0 || selectedTypes.length > 0;
  const selectedTechGroups = techGroups.filter((group) =>
    selectedTech.includes(group.slug),
  );
  const selectedTypeItems = types.filter((type) =>
    selectedTypes.includes(type.slug),
  );

  useEffect(() => {
    if (!openMenu) return;

    const current = openMenu;

    const handlePointerDown = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
      }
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
    if (openMenu) {
      triggerRefs.current[openMenu]?.focus();
    }
    setOpenMenu(null);
  };

  const toggleMenu = (menu: MenuId) => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };

  const panelId = (menu: MenuId) => `${baseId}-${menu}`;
  const sortLabel = sort === "published" ? "Published" : "Activity";
  const statusLabel = `${String(resultCount)} of ${String(
    totalCount,
  )} project${totalCount === 1 ? "" : "s"} shown.`;

  return (
    <div
      ref={barRef}
      className="sticky top-0 z-30 mt-6 w-full rounded-box border border-base-300/60 bg-base-100 shadow-lg sm:top-2 sm:bg-base-100/85 sm:backdrop-blur"
    >
      <div className="p-3">
        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <FilterMenu
              id={panelId("tech")}
              label="Tech filters"
              triggerLabel="Tech"
              mobileTriggerLabel="Tech"
              count={selectedTech.length}
              open={openMenu === "tech"}
              onToggle={() => {
                toggleMenu("tech");
              }}
              onClose={closeMenu}
              triggerRef={(node) => {
                triggerRefs.current.tech = node;
              }}
              wrapperClassName="flex-1 sm:flex-none"
              triggerClassName="w-full sm:w-auto sm:min-w-36"
            >
              <TechOptions
                groups={techGroups}
                selected={selectedTech}
                counts={techCounts}
                onToggle={onToggleTech}
              />
            </FilterMenu>

            <FilterMenu
              id={panelId("type")}
              label="Project type filters"
              triggerLabel="Project type"
              mobileTriggerLabel="Type"
              count={selectedTypes.length}
              open={openMenu === "type"}
              onToggle={() => {
                toggleMenu("type");
              }}
              onClose={closeMenu}
              triggerRef={(node) => {
                triggerRefs.current.type = node;
              }}
              wrapperClassName="flex-1 sm:flex-none"
              triggerClassName="w-full sm:w-auto sm:min-w-40"
            >
              <TypeOptions
                types={types}
                selected={selectedTypes}
                counts={typeCounts}
                onToggle={onToggleType}
              />
            </FilterMenu>
          </div>

          <div className="hidden shrink-0 sm:block">
            <ResultCount
              resultCount={resultCount}
              totalCount={totalCount}
              hasFilters={hasFilters}
            />
          </div>

          <FilterMenu
            id={panelId("sort")}
            label="Sort projects"
            triggerLabel={`Sort: ${sortLabel}`}
            mobileTriggerLabel="Sort"
            count={0}
            open={openMenu === "sort"}
            onToggle={() => {
              toggleMenu("sort");
            }}
            onClose={closeMenu}
            triggerRef={(node) => {
              triggerRefs.current.sort = node;
            }}
            wrapperClassName="shrink-0"
            triggerClassName="w-full sm:w-auto sm:min-w-40"
            align="right"
          >
            <SortOptions sort={sort} onChange={onSortChange} />
          </FilterMenu>
        </div>

        <div
          className={`mt-2 flex items-center gap-2 border-t border-base-300/50 pt-2 ${
            hasFilters ? "sm:flex" : "sm:hidden"
          }`}
        >
          <ResultCount
            className="text-xs sm:hidden"
            resultCount={resultCount}
            totalCount={totalCount}
            hasFilters={hasFilters}
          />

          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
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
            {selectedTypeItems.map((type) => (
              <ActiveChip
                key={`type-${type.slug}`}
                label={type.name}
                onRemove={() => {
                  onToggleType(type.slug);
                }}
              />
            ))}
          </div>

          {hasFilters ? (
            <button
              type="button"
              onClick={onClear}
              className="shrink-0 rounded-field px-2 py-1 text-xs font-semibold text-base-content/60 transition-colors hover:bg-base-200 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Clear all
            </button>
          ) : null}
        </div>

        <p
          className="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {statusLabel}
        </p>
      </div>
    </div>
  );
}
