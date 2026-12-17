import { Request, Response, NextFunction } from 'express';

export type ServerRole = 'primary' | 'standby';

export interface OwnershipState {
  enabled: boolean;
  serverId: string;
  role: ServerRole;
  epoch: number;
  leaseExpiresAt: number | null;
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function getOwnershipState(): OwnershipState {
  const enabled =
    process.env.ENABLE_OWNERSHIP_FENCING === 'true' ||
    (process.env.NODE_ENV === 'production' && process.env.ENABLE_OWNERSHIP_FENCING !== 'false');

  const serverId = process.env.SERVER_ID || 'server-a';
  const role: ServerRole = process.env.SERVER_ROLE === 'standby' ? 'standby' : 'primary';
  const epoch = Number(process.env.OWNERSHIP_EPOCH || '1');
  const rawExpiry = process.env.LEASE_EXPIRES_AT;
  const leaseExpiresAt = rawExpiry ? Date.parse(rawExpiry) : null;

  return { enabled, serverId, role, epoch, leaseExpiresAt };
}

export function isWritablePrimary(state: OwnershipState, now = Date.now()): boolean {
  if (!state.enabled) return true;
  if (state.role !== 'primary') return false;
  if (!Number.isFinite(state.epoch) || state.epoch < 1) return false;
  if (state.leaseExpiresAt !== null && (!Number.isFinite(state.leaseExpiresAt) || now > state.leaseExpiresAt)) {
    return false;
  }
  return true;
}

export function requirePrimaryOwnership(req: Request, res: Response, next: NextFunction): void {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const state = getOwnershipState();
  if (!isWritablePrimary(state)) {
    res.status(503).json({
      error:
        state.role === 'standby'
          ? 'Standby server cannot accept writes'
          : 'Primary ownership lease expired or invalid; failing closed',
      serverId: state.serverId,
      role: state.role,
    });
    return;
  }

  next();
}
