import 'server-only';
import { auditLog, db } from '@/app/lib/db';

export function audit(actorId: string, action: string, target: string, details?: string): void {
  db.insert(auditLog).values({ actorId, action, target, details: details ?? null }).run();
}
