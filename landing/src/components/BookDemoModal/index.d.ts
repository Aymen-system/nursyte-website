// Types for the Claude Design "Book a Demo" package (plain .jsx, kept exactly as exported).
// This declaration lets the strict TypeScript project import it without changing the component.
import type { ReactElement, ReactNode } from 'react';

export interface DemoRequest {
  name: string;
  email: string;
  company: string;
  topic: string | null;
}

/** Resolve only on a genuinely accepted request; throw / reject on any failure. */
export type DemoSubmitHandler = (data: DemoRequest) => Promise<unknown>;

export declare const DEFAULT_TOPICS: string[];

export declare function BookDemoModal(props: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: DemoSubmitHandler;
  topics?: string[];
}): ReactElement | null;

export declare function BookDemoProvider(props: {
  children: ReactNode;
  onSubmit?: DemoSubmitHandler;
  topics?: string[];
}): ReactElement;

export declare function useBookDemo(): { openDemo: () => void; closeDemo: () => void; isOpen: boolean };

export declare const submitDemoRequest: DemoSubmitHandler;
