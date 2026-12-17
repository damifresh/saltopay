import React, { useState } from 'react';
import { Receipt } from 'privacy-pools-v2-monorepo/packages/evm-sdk';

/**
 * Simple Auditor UI – displays a list of receipts and allows verification of each.
 * In a full implementation, verification would call the SDK to validate proofs against the on‑chain verifier.
 * Here we provide a placeholder UI that accepts a JSON array of receipts.
 */
const AuditorPage: React.FC = () => {
  const [jsonInput, setJsonInput] = useState('');
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [error, setError] = useState('');

  const handleLoad = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (!Array.isArray(parsed)) {
        throw new Error('Input must be an array of receipts');
      }
      setReceipts(parsed);
      setError('');
    } catch (e:any) {
      setError(e.message);
    }
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Auditor – Verify Payroll Receipts</h1>
      <textarea
        placeholder="Paste JSON array of receipts here..."
        value={jsonInput}
        onChange={(e) => setJsonInput(e.target.value)}
        rows={10}
        style={{ width: '100%', fontFamily: 'monospace' }}
      />
      <br />
      <button onClick={handleLoad} style={{ marginTop: '0.5rem' }}>
        Load Receipts
      </button>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      {receipts.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h2>Receipts</h2>
          <ul>
            {receipts.map((r, idx) => (
              <li key={idx} style={{ marginBottom: '1rem' }}>
                <strong>NoteHash:</strong> {r.noteHash}<br />
                <strong>Nullifier:</strong> {r.nullifier}<br />
                <strong>Timestamp:</strong> {new Date(r.metadata.timestamp).toLocaleString()}<br />
                <strong>Recipient (hashed):</strong> {r.metadata.recipient}<br />
                <strong>Amount Label:</strong> {r.metadata.amountLabel}
                {/* In a full version we would call SDK.verifyProof(r.proof) and show result */}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AuditorPage;
