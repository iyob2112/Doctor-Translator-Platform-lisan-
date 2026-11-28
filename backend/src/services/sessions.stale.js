import { prisma } from "../config/db.js";
import { expireOpenRequests } from "./matching.service.js";

const PENDING_MS = 20 * 60 * 1000;
const ACTIVE_MS = 4 * 60 * 60 * 1000;

export async function closeStaleSessions(io) {
  const now = Date.now();
  const pendingCutoff = new Date(now - PENDING_MS);
  const activeCutoff = new Date(now - ACTIVE_MS);
  const stale = await prisma.session.findMany({
    where: {
      OR: [
        { status: "pending", createdAt: { lt: pendingCutoff } },
        { status: "active", startedAt: { lt: activeCutoff } },
        { status: "active", startedAt: null, createdAt: { lt: activeCutoff } },
      ],
    },
    select: { id: true, doctorId: true, translatorId: true },
  });

  for (const session of stale) {
    await expireOpenRequests(session.id);
    await prisma.session.update({
      where: { id: session.id },
      data: {
        status: "cancelled",
        endedAt: new Date(),
        durationSeconds: 0,
      },
    });
    if (!io) continue;
    io.to(`session:${session.id}`).emit("session:ended", { session_id: session.id });
    if (session.doctorId) io.to(`user:${session.doctorId}`).emit("session:ended", { session_id: session.id });
    if (session.translatorId) {
      io.to(`user:${session.translatorId}`).emit("session:ended", { session_id: session.id });
    }
  }

  return stale.length;
}
