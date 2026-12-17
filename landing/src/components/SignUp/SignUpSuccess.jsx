import { useEffect, useRef } from 'react';
import { ArrowIcon, Badge, CheckGlyph } from './icons.jsx';

export default function SignUpSuccess({ firstName, onContinue }) {
  const btn = useRef(null);
  useEffect(() => { btn.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="nsu-done nsu-show" aria-live="polite">
      <Badge><CheckGlyph /></Badge>
      <h2>Welcome to Nursyte{firstName ? `, ${firstName}` : ''}.</h2>
      <p>Your account has been created. Your first question is waiting.</p>
      <button ref={btn} className="nsu-go" type="button" onClick={onContinue}>Go to my dashboard<ArrowIcon /></button>
    </div>
  );
}
