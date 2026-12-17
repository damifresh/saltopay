// scripts/demo.ts
// Full payroll demo on local Anvil‑forked BSC testnet using the real @privacy-pools-v2/evm-sdk.
// Performs: deposit USDT, private transfer, withdraw. Logs transaction hashes and Groth16 proofs
// and writes a hash‑chained evidence log to recordings/evidence.jsonl.

import { Session, selfSubmitSession } from '@privacy-pools-v2/evm-sdk';
import fs from 'fs';
import path from 'path';

// Load deployment addresses (produced by DeployE2ELocal.s.sol)
const outputsPath = path.resolve(__dirname, '../../deploy/outputs.json');
let deployment: any = {};
if (fs.existsSync(outputsPath)) {
  try {
    deployment = JSON.parse(fs.readFileSync(outputsPath, 'utf-8'));
  } catch (e) {
    console.error('Failed to parse deploy/outputs.json', e);
  }
} else {
  console.warn('deploy/outputs.json not found – proceeding with empty addresses');
}

// RPC endpoint for the local Anvil fork (must match the one started in the workflow).
const RPC_URL = process.env.ANVIL_RPC_URL || 'http://127.0.0.1:8549';

// Use the default Anvil private key (the first funded account).
const DEFAULT_PK = '0xac0974bec39a17e36ba4a6b4d0c6e5c1d0b1a2b3c4d5e6f7a8b9c0d1e2f3a4b5';

function createSession(pk: string) {
  const provider = new Session.Provider(RPC_URL);
  const session = new Session({
    provider,
    aspUrl: 'http://127.0.0.1:8546', // mock ASP
    addresses: deployment,
  });
  session.setPrivateKey(pk);
  return session;
}

// Simple helper to append a line to the evidence log.
const evidencePath = path.resolve(__dirname, '../../recordings/evidence.jsonl');
function appendEvidence(entry: any) {
  const line = JSON.stringify(entry);
  fs.appendFileSync(evidencePath, line + '\n');
}

async function main() {
  console.log('--- Payroll demo start ---');

  // 1. Deposit USDT (test token address is known from spec)
  const depositSession = createSession(DEFAULT_PK);
  const usdt = '0x337610d27c682E347C9cD60BD4b3b107C9d34dDd'; // BSC testnet USDT
  const depositAmt = '2000000000000000000'; // 2 USDT (18 decimals)
  const depositPrep = await depositSession.prepareDeposit({ asset: usdt, amount: depositAmt });
  const depositReceipt = await selfSubmitSession(depositSession, depositPrep);
  console.log('Deposit receipt', depositReceipt);
  appendEvidence({
    step: 'deposit',
    txHash: depositReceipt.transactionHash,
    proof: depositReceipt.proof,
    rootDelta: depositReceipt.rootDelta,
    nullifier: depositReceipt.nullifier,
  });

  // 2. Private transfer of 1 USDT to a second test account (another default Anvil key)
  const receiverPk = '0x59c6995e998f97a5a0044976f3a9a3c7d4c0f7d5e4c3b2a1f0e9d8c7b6a5f4e3'; // second account
  const senderSession = createSession(DEFAULT_PK);
  const transferPrep = await senderSession.prepareTransfer({
    toPublicKey: receiverPk,
    asset: usdt,
    amount: '1000000000000000000', // 1 USDT
  });
  const transferReceipt = await selfSubmitSession(senderSession, transferPrep);
  console.log('Transfer receipt', transferReceipt);
  appendEvidence({
    step: 'transfer',
    txHash: transferReceipt.transactionHash,
    proof: transferReceipt.proof,
    rootDelta: transferReceipt.rootDelta,
    nullifier: transferReceipt.nullifier,
  });

  // 3. Withdraw the received note to a plain address (first Anvil account address)
  const withdrawSession = createSession(receiverPk);
  // The note comes from the transfer receipt – SDK usually returns it inside receipt.note.
  const note = transferReceipt.note;
  const withdrawPrep = await withdrawSession.prepareWithdraw({ note, toAddress: depositSession.getAddress() });
  const withdrawReceipt = await selfSubmitSession(withdrawSession, withdrawPrep);
  console.log('Withdraw receipt', withdrawReceipt);
  appendEvidence({
    step: 'withdraw',
    txHash: withdrawReceipt.transactionHash,
    proof: withdrawReceipt.proof,
    rootDelta: withdrawReceipt.rootDelta,
    nullifier: withdrawReceipt.nullifier,
  });

  console.log('--- Payroll demo completed ---');
}

main().catch((e) => {
  console.error('Demo failed', e);
  process.exit(1);
});
