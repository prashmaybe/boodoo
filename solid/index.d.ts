export interface SolidDisclosureOptions {
  defaultOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

export interface SolidDisclosureReturn {
  isOpen(): boolean;
  open(): void;
  close(): void;
  toggle(): void;
  subscribe(fn: (open: boolean) => void): () => void;
  getTriggerProps<T extends Record<string, any>>(
    props?: T
  ): T & { 'aria-expanded': boolean; onClick: (e?: any) => void };
  getDialogProps<T extends Record<string, any>>(
    props?: T
  ): T & { role: string; 'aria-modal': string; hidden: boolean };
}

export declare function createDisclosure(options?: SolidDisclosureOptions): SolidDisclosureReturn;

export interface SolidComboboxItem {
  id?: string;
  label: string;
  value: any;
  meta?: string;
}

export interface SolidComboboxOptions {
  items?: SolidComboboxItem[];
  value?: any;
  defaultValue?: string;
  onChange?: (value: any) => void;
  getOptionMeta?: (item: SolidComboboxItem) => string;
}

export interface SolidComboboxReturn {
  query(): string;
  setQuery(val: string): void;
  isOpen(): boolean;
  setIsOpen(val: boolean): void;
  activeIndex(): number;
  selectedValue(): any;
  filteredItems(): SolidComboboxItem[];
  selectItem(item: SolidComboboxItem): void;
  subscribe(
    fn: (state: {
      query: string;
      isOpen: boolean;
      activeIndex: number;
      selectedValue: any;
      filteredItems: SolidComboboxItem[];
    }) => void
  ): () => void;
  getInputProps<T extends Record<string, any>>(props?: T): T & Record<string, any>;
  getListboxProps<T extends Record<string, any>>(props?: T): T & Record<string, any>;
  getOptionProps<T extends Record<string, any>>(
    item: SolidComboboxItem,
    index: number,
    props?: T
  ): T & Record<string, any>;
}

export declare function createCombobox(options?: SolidComboboxOptions): SolidComboboxReturn;

export interface SolidAccordionOptions {
  allowMultiple?: boolean;
  defaultExpanded?: string[];
}

export interface SolidAccordionReturn {
  expandedKeys(): string[];
  isExpanded(key: string): boolean;
  toggle(key: string): void;
  subscribe(fn: (keys: string[]) => void): () => void;
  getButtonProps<T extends Record<string, any>>(key: string, props?: T): T & Record<string, any>;
  getPanelProps<T extends Record<string, any>>(key: string, props?: T): T & Record<string, any>;
}

export declare function createAccordion(options?: SolidAccordionOptions): SolidAccordionReturn;

export interface SolidDirectionReturn {
  direction(): 'ltr' | 'rtl' | 'auto';
  isRtl(): boolean;
  setDirection(val: 'ltr' | 'rtl' | 'auto'): void;
  toggleDirection(): void;
  subscribe(fn: (dir: 'ltr' | 'rtl' | 'auto') => void): () => void;
}

export declare function createDirection(initial?: 'ltr' | 'rtl' | 'auto'): SolidDirectionReturn;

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
