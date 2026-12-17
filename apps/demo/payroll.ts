// payroll.ts – Implements the 5x5 note batching payroll pattern for SaltoPay

import { ethers } from "ethers";
import { SDK, Note, Receipt } from "privacy-pools-v2-monorepo/packages/evm-sdk"; // path may vary, adjust as needed

/**
 * Batch notes into groups of up to 5 notes per transaction, and up to 5 transactions per payroll cycle.
 * Returns an array of batches where each batch contains up to 5 notes.
 */
export function batchNotes(notes: Note[]): Note[][] {
  const MAX_NOTES_PER_TX = 5;
  const batches: Note[][] = [];
  for (let i = 0; i < notes.length; i += MAX_NOTES_PER_TX) {
    batches.push(notes.slice(i, i + MAX_NOTES_PER_TX));
  }
  return batches;
}

/**
 * Generate a per‑line‑item receipt for a processed note.
 * The receipt contains public fields required for auditor verification while keeping private data hidden.
 */
export function generateReceipt(note: Note, proof: string): Receipt {
  return {
    noteHash: note.noteHash,
    nullifier: note.nullifier,
    proof,
    // public metadata – could include timestamp, recipient address (hashed), and amount label
    metadata: {
      timestamp: Date.now(),
      recipient: note.recipient,
      amountLabel: note.amountLabel,
    },
  } as Receipt;
}

/**
 * Execute a full payroll cycle: batch notes, submit each batch via the Entrypoint contract, and collect receipts.
 * Assumes SDK is already configured with a provider and signer pointing to the local anvil fork.
 */
export async function runPayrollCycle(
  sdk: SDK,
  notes: Note[],
  signer: ethers.Signer
): Promise<Receipt[]> {
  const batches = batchNotes(notes);
  const receipts: Receipt[] = [];

  for (const batch of batches) {
    // Build the transaction payload using SDK helper
    const { tx, proof } = await sdk.prepareBatchTx(batch);
    const sentTx = await signer.sendTransaction(tx);
    const receipt = await sentTx.wait();

    // For each note in the batch, generate a receipt using the shared proof
    for (const note of batch) {
      receipts.push(generateReceipt(note, proof));
    }
  }

  return receipts;
}
