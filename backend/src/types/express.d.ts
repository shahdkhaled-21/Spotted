// Adds req.user (set by requireAuth) to Express's Request type, so no casts are needed.
declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}
export {};