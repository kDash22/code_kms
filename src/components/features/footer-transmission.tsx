'use client';

import { useRef, useState } from 'react';
import { transmission } from '../../../data/transmission';
import { encodeBinary } from '../../lib/binary';

const signal = encodeBinary(transmission.code);

export function FooterTransmission() {
  const field = useRef<HTMLTextAreaElement>(null);
  const [notice, setNotice] = useState('');

  async function copySignal() {
    try {
      await navigator.clipboard.writeText(signal);
      setNotice('Signal copied.');
    } catch {
      field.current?.focus();
      field.current?.select();
      setNotice('Signal selected. Copy it to take it to Binary Lab.');
    }
  }

  return (
    <details className="footer-transmission">
      <summary>Unidentified signal</summary>
      <textarea ref={field} aria-label="Binary signal" readOnly value={signal} rows={3} />
      <div className="transmission-actions">
        <button type="button" onClick={copySignal}>Copy signal</button>
        <a href="#translator">Open Binary Lab</a>
      </div>
      <p role="status">{notice}</p>
    </details>
  );
}
