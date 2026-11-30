'use client';

import { useState } from 'react';
import { bitChallenges } from '../../../data/explore';
import { decodeBinary, encodeBinary } from '../../lib/binary';

export function BitChallenge() {
  const [index, setIndex] = useState(0);
  const [bits, setBits] = useState(() => encodeBinary(bitChallenges[0].from));
  const [hint, setHint] = useState(false);
  const puzzle = bitChallenges[index];
  const targetBits = encodeBinary(puzzle.to);
  const current = decodeBinary(bits).output;
  const printable = current && /^[!-~]$/.test(current) ? current : '—';
  const solved = bits === targetBits;

  function next() {
    const nextIndex = (index + 1) % bitChallenges.length;
    setIndex(nextIndex);
    setBits(encodeBinary(bitChallenges[nextIndex].from));
    setHint(false);
  }

  return (
    <div className="bit-challenge" aria-labelledby="challenge-heading">
      <div className="challenge-copy">
        <p className="eyebrow">Bit challenge</p>
        <h3 id="challenge-heading">Make one bit count.</h3>
        <p>Turn <b>{puzzle.from}</b> into <b>{puzzle.to}</b> by flipping one bit.</p>
      </div>
      <div className="challenge-board">
        <div className="challenge-bits" role="group" aria-label="Challenge bits">
          {[...bits].map((bit, position) => (
            <button type="button" className="challenge-bit" key={position}
              aria-label={`Toggle bit ${7 - position}, value ${bit}`}
              aria-pressed={bit === '1'} aria-disabled={solved || undefined}
              onClick={() => {
                if (!solved) setBits(bits.slice(0, position) + (bit === '1' ? '0' : '1') + bits.slice(position + 1));
              }}>
              {bit}
            </button>
          ))}
        </div>
        <div className="challenge-actions">
          <p role="status">{solved ? `Solved. This byte reads ${puzzle.to}.` : `Current character: ${printable}`}</p>
          {solved ? <button type="button" className="challenge-action" onClick={next}>Next challenge</button>
            : <button type="button" className="challenge-action" aria-expanded={hint} aria-controls="challenge-hint" onClick={() => setHint(!hint)}>Hint</button>}
        </div>
        <p id="challenge-hint" className="challenge-hint" hidden={!hint || solved}>
          {puzzle.to} is <code>{targetBits}</code>. Compare it with the bits above.
        </p>
      </div>
    </div>
  );
}
