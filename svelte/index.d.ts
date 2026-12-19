export type Unsubscriber = () => void;

export interface Readable<T> {
  subscribe(run: (value: T) => void): Unsubscriber;
}

export interface DisclosureActionOptions {
  defaultOpen?: boolean;
  open?: boolean;
}

export declare function disclosure(
  node: HTMLElement,
  options?: DisclosureActionOptions
): {
  update(newOptions?: DisclosureActionOptions): void;
  destroy(): void;
};

export declare function tooltip(
  node: HTMLElement,
  options?: string | { content: string }
):
  | {
      update(newContent?: string | { content: string }): void;
      destroy(): void;
    }
  | undefined;

export declare function clickOutside(
  node: HTMLElement,
  handler: (event: PointerEvent) => void
): {
  update(newHandler: (event: PointerEvent) => void): void;
  destroy(): void;
};

export declare function focusTrap(
  node: HTMLElement,
  active?: boolean
): {
  update(nextActive?: boolean): void;
  destroy(): void;
};

export interface SvelteDisclosureOptions {
  defaultOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

export interface SvelteDisclosureStore extends Readable<boolean> {
  open(): void;
  close(): void;
  toggle(): void;
}

export declare function createDisclosureStore(
  options?: SvelteDisclosureOptions
): SvelteDisclosureStore;
export declare const createDisclosure: typeof createDisclosureStore;

export interface SvelteComboboxItem {
  id?: string;
  label: string;
  value: any;
  meta?: string;
}

export interface SvelteComboboxOptions {
  items?: SvelteComboboxItem[];
  value?: any;
  defaultValue?: string;
  onChange?: (value: any) => void;
  getOptionMeta?: (item: SvelteComboboxItem) => string;
}

export interface SvelteComboboxState {
  query: string;
  isOpen: boolean;
  activeIndex: number;
  selectedValue: any;
  filteredItems: SvelteComboboxItem[];
}

export interface SvelteComboboxStore extends Readable<SvelteComboboxState> {
  setQuery(query: string): void;
  setIsOpen(isOpen: boolean): void;
  selectItem(item: SvelteComboboxItem): void;
}

export declare function createComboboxStore(options?: SvelteComboboxOptions): SvelteComboboxStore;

export interface SvelteAccordionOptions {
  allowMultiple?: boolean;
  defaultExpanded?: string[];
}

export interface SvelteAccordionStore extends Readable<string[]> {
  toggle(key: string): void;
  isExpanded(key: string): boolean;
}

export declare function createAccordionStore(
  options?: SvelteAccordionOptions
): SvelteAccordionStore;

export interface SvelteDirectionStore extends Readable<'ltr' | 'rtl' | 'auto'> {
  setDirection(val: 'ltr' | 'rtl' | 'auto'): void;
  toggleDirection(): void;
}

export declare function createDirectionStore(
  initial?: 'ltr' | 'rtl' | 'auto'
): SvelteDirectionStore;

export declare function foldAccents(str: string): string;
export declare function highlightMatches(
  text: string,
  query: string
): Array<{ text: string; match: boolean }>;

export function createTimeSlots(
  step?: number,
  use24h?: boolean
): Array<{ value: string; label: string }>;
export function getKpiCardProps(trendTone?: string): { cardClass: string; badgeClass: string };
