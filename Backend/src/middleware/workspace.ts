import type { NextFunction, Request, Response } from 'express'

export interface WorkspaceRequest extends Request {
  workspaceId?: string
}

/**
 * Extracts an anonymous workspace identifier from the `x-workspace-id` header
 * (or falls back to a default anonymous workspace ID for MVP usage).
 */
export function attachWorkspace(
  req: WorkspaceRequest,
  _res: Response,
  next: NextFunction,
): void {
  const headerId = req.header('x-workspace-id')?.trim()
  req.workspaceId =
    headerId && /^[A-Za-z0-9_-]{6,64}$/.test(headerId)
      ? headerId
      : 'anonymous-default'
  next()
}
