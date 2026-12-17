import type { ComponentProps, MouseEvent } from 'react';
import Button from './Button';
import { useBookDemo } from './BookDemoModal';

type Props = Omit<ComponentProps<typeof Button>, 'href'>;

/**
 * The site's existing Button (same anchor, classes and hover), opening the shared
 * "Book a Demo" modal instead of following a link.
 */
export default function BookDemoButton({ onClick, ...rest }: Props) {
  const { openDemo } = useBookDemo();
  const open = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onClick?.(e); // e.g. the mobile menu closes itself first
    openDemo();
  };
  return <Button href="#book-a-demo" aria-haspopup="dialog" onClick={open} {...rest} />;
}
