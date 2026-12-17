// saltopay/apps/api/src/saltopay.ts
// Core API implementation using the real @privacy-pools-v2/evm-sdk.
// This module provides thin wrappers that the Fastify server (server.ts) calls.

import { Session, selfSubmitSession } from '@privacy-pools-v2/evm-sdk';
import fs from 'fs';
import path from 'path';

// Load deployment addresses from the local deploy output.
const outputsPath = path.resolve(__dirname, '../../../deploy/outputs.json');
let deployment: any = {};
if (fs.existsSync(outputsPath)) {
  try {
    deployment = JSON.parse(fs.readFileSync(outputsPath, 'utf-8'));
  } catch (e) {
    console.error('Failed to parse deploy/outputs.json', e);
  }
} else {
  console.warn('deploy/outputs.json not found – SDK functions may lack address config');
}

// RPC endpoint for the local Anvil fork (must match the one started in the workflow).
const RPC_URL = process.env.ANVIL_RPC_URL || 'http://127.0.0.1:8549';

// Helper to create a Session bound to the local fork and the mock ASP.
function createSession(actorPrivateKey: string) {
  // The SDK expects a provider and an optional ASP endpoint.
  const provider = new Session.Provider(RPC_URL);
  const session = new Session({
    provider,
    // Mock ASP URL – the repo contains a mock-asp service.
    aspUrl: 'http://127.0.0.1:8546',
    // Pass the deployed contract addresses if available.
    addresses: deployment,
  });
  session.setPrivateKey(actorPrivateKey);
  return session;
}

// Deposit operation – expects a body with {privateKey, asset, amount, noteMetadata?}
export async function deposit(body: any) {
  const { privateKey, asset, amount, noteMetadata } = body;
  if (!privateKey || !asset || !amount) {
    throw new Error('Missing required fields: privateKey, asset, amount');
  }
  const session = createSession(privateKey);
  // Prepare a deposit session.
  const prep = await session.prepareDeposit({ asset, amount, noteMetadata });
  // Submit the transaction to the local relayer (selfSubmitSession handles it).
  const receipt = await selfSubmitSession(session, prep);
  return receipt;
}

// Pay (private transfer) operation – expects {privateKey, toPublicKey, asset, amount}
export async function pay(body: any) {
  const { privateKey, toPublicKey, asset, amount } = body;
  if (!privateKey || !toPublicKey || !asset || !amount) {
    throw new Error('Missing required fields for pay');
  }
  const session = createSession(privateKey);
  const prep = await session.prepareTransfer({
    toPublicKey,
    asset,
    amount,
  });
  const receipt = await selfSubmitSession(session, prep);
  return receipt;
}

// Withdraw operation – expects {privateKey, note, toAddress}
export async function withdraw(body: any) {
  const { privateKey, note, toAddress } = body;
  if (!privateKey || !note || !toAddress) {
    throw new Error('Missing required fields for withdraw');
  }
  const session = createSession(privateKey);
  const prep = await session.prepareWithdraw({ note, toAddress });
  const receipt = await selfSubmitSession(session, prep);
  return receipt;
}

// Audit operation – returns basic info about the deployed contracts.
export async function audit() {
  // Simple audit: expose the loaded deployment addresses and RPC.
  return {
    rpcUrl: RPC_URL,
    deployment,
  };
}

// Export types for clarity (optional).
export type DepositRequest = {
  privateKey: string;
  asset: string;
  amount: string | number;
  noteMetadata?: any;
};
export type PayRequest = {
  privateKey: string;
  toPublicKey: string;
  asset: string;
  amount: string | number;
};
export type WithdrawRequest = {
  privateKey: string;
  note: any;
  toAddress: string;
};
