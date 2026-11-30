'use client';

import { useMemo, useState } from 'react';
import { BitChallenge } from './bit-challenge';
import { event } from '../../../data/event';
import { transmission } from '../../../data/transmission';
import { ui } from '../../../data/interface';
import { decodeBinary, encodeBinary, readBinaryBytes } from '../../lib/binary';

const copy = ui.translator;
const bitWeights = [128, 64, 32, 16, 8, 4, 2, 1] as const;

type ByteInspectorProps = {
  byte?: string;
  count: number;
  index: number;
  onSelect: (index: number) => void;
  onFlip: (index: number) => void;
};

function ByteInspector({ byte, count, index, onSelect, onFlip }: ByteInspectorProps) {
  const decimal = byte ? Number.parseInt(byte, 2) : null;
  const hex = decimal === null ? '—' : `0x${decimal.toString(16).padStart(2, '0').toUpperCase()}`;
  const ascii = decimal === 32 ? 'Space'
    : decimal !== null && decimal > 32 && decimal < 127 ? String.fromCharCode(decimal) : '—';

  return (
    <aside className="byte-inspector" aria-labelledby="byte-inspector-heading">
      <div className="byte-inspector-heading">
        <h3 id="byte-inspector-heading">{copy.inspector}</h3>
        <span className="byte-total">{count} {count === 1 ? 'byte' : 'bytes'}</span>
      </div>
      <div className="byte-pager">
        <button type="button" aria-label={copy.previousByte} disabled={index <= 0} onClick={() => onSelect(index - 1)}>‹</button>
        <p aria-live="polite">{copy.byte} {byte ? index + 1 : '—'} <span>/ {count}</span></p>
        <button type="button" aria-label={copy.nextByte} disabled={!byte || index + 1 >= count} onClick={() => onSelect(index + 1)}>›</button>
      </div>
      <div className="byte-bits" role="group" aria-label="Bits from most to least significant">
        {bitWeights.map((weight, bit) => (
          <div className="byte-bit" key={weight}>
            <button type="button" disabled={!byte}
              aria-label={`Toggle bit ${7 - bit} (weight ${weight})`}
              aria-pressed={byte ? byte[bit] === '1' : undefined} onClick={() => onFlip(bit)}>
              {byte?.[bit] ?? '–'}
            </button>
            <span aria-hidden="true">{weight}</span>
          </div>
        ))}
      </div>
      <dl className="byte-values" aria-live="polite">
        <div><dt>{copy.decimal}</dt><dd>{decimal ?? '—'}</dd></div>
        <div><dt>{copy.hexadecimal}</dt><dd>{hex}</dd></div>
        <div><dt>{copy.ascii}</dt><dd>{ascii}</dd></div>
      </dl>
      <p className="field-note">{byte ? copy.inspectorHint : copy.inspectorEmpty}</p>
    </aside>
  );
}

export function Translator() {
  const [isEncoding, setEncoding] = useState(true);
  const [input, setInput] = useState<string>(copy.examples[0].text);
  const [selection, setSelection] = useState(0);
  const [notice, setNotice] = useState('');
  const { output, error, bytes } = useMemo(() => {
    const result = isEncoding ? { output: encodeBinary(input) } : input.trim() ? decodeBinary(input) : { output: '' };
    const output = result.output ?? '';
    const error = 'error' in result && result.error ? copy[result.error] : '';
    const bytes = readBinaryBytes(isEncoding ? output : input) ?? [];
    return { output, error, bytes };
  }, [input, isEncoding]);
  const active = Math.min(selection, Math.max(0, bytes.length - 1));
  const from = isEncoding ? copy.text : copy.binary;
  const to = isEncoding ? copy.binary : copy.text;

  function replaceInput(value: string) {
    setInput(value);
    setSelection(0);
    setNotice('');
  }

  function switchMode(encode: boolean) {
    if (encode === isEncoding) return;
    replaceInput(output);
    setEncoding(encode);
  }

  function flipBit(bit: number) {
    const byte = bytes[active];
    if (!byte) return;
    const updated = byte.slice(0, bit) + (byte[bit] === '1' ? '0' : '1') + byte.slice(bit + 1);
    const next = bytes.with(active, updated).join(' ');
    setInput(next);
    setEncoding(false);
    setSelection(active);
    setNotice('');
  }

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(output);
      setNotice(copy.copied);
    } catch {
      setNotice(copy.copyError);
    }
  }

  return (
    <section className="section translator-section" id="translator" tabIndex={-1} aria-labelledby="translator-heading">
      <div className="wrap">
        <div className="translator-intro">
          <div>
            <p className="eyebrow">{copy.label}</p>
            <h2 id="translator-heading">{event.tagline}</h2>
          </div>
          <p className="section-description">{copy.description}</p>
        </div>
        <div className="terminal-workspace">
          <div className="terminal-converter">
            <div className="terminal-top">
              <h3>{copy.converter}</h3>
              <div className="terminal-switch" role="group" aria-label="Conversion direction">
                <button type="button" aria-pressed={isEncoding} onClick={() => switchMode(true)}>{copy.textMode}</button>
                <button type="button" aria-pressed={!isEncoding} onClick={() => switchMode(false)}>{copy.binaryMode}</button>
              </div>
            </div>
            <div className="terminal-fields">
              <div className="terminal-field">
                <label htmlFor="translator-input">Input <span>{from}</span></label>
                <textarea id="translator-input" value={input} spellCheck={false} rows={4}
                  aria-invalid={!!error}
                  aria-describedby={!isEncoding ? error ? 'translator-error' : 'translator-hint' : undefined}
                  onChange={(e) => replaceInput(e.target.value)}
                  placeholder={isEncoding ? copy.textPlaceholder : copy.binaryPlaceholder} />
              </div>
              <span className="terminal-direction" aria-hidden="true">→</span>
              <div className="terminal-field terminal-output">
                <label htmlFor="translator-output">Output <span>{to}</span></label>
                <textarea id="translator-output" className={isEncoding ? 'binary-output' : undefined}
                  rows={4} readOnly value={output} placeholder={copy.empty} />
              </div>
            </div>
            <div className="terminal-bottom">
              <div className="terminal-examples" role="group" aria-label="Sample inputs">
                <span>Try</span>
                {copy.examples.map(({ label, text }) => (
                  <button className="terminal-example" type="button" key={label} onClick={() => {
                    replaceInput(text);
                    setEncoding(true);
                  }}>{label}</button>
                ))}
              </div>
              <button type="button" className="terminal-copy" disabled={!output} onClick={copyOutput}>{copy.copy}</button>
            </div>
            {!isEncoding && !error && <p id="translator-hint" className="field-note">{copy.hint}</p>}
            <div className="transmission-reply" role="status">
              {!isEncoding && output === transmission.code && (
                <><strong>Transmission received</strong><p>{transmission.reply}</p></>
              )}
            </div>
            <div className="terminal-feedback field-note" role="status">
              {error && <span id="translator-error">{error}</span>}{notice}
            </div>
          </div>
          <ByteInspector byte={bytes[active]} count={bytes.length} index={active} onSelect={setSelection} onFlip={flipBit} />
        </div>
        <BitChallenge />
      </div>
    </section>
  );
}
