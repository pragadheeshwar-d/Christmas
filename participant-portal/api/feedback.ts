const FORMFLOW_BASE = 'https://formflow.gssriram.workers.dev/api/v1';
const FORMFLOW_SLUG = 'techxmas-2026-preliminary-quiz-feedback--8468bf';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {};
    let sessionId: string | null = body.session_id ?? null;

    if (!sessionId) {
      try {
        const startRes = await fetch(`${FORMFLOW_BASE}/public/forms/${FORMFLOW_SLUG}/start`, {
          method: 'POST',
        });
        if (startRes.ok) {
          const startData = (await startRes.json()) as { session_id?: string };
          sessionId = startData.session_id ?? null;
        }
      } catch {
        // Proceed without session_id if start endpoint is unavailable
      }
    }

    const upstreamRes = await fetch(`${FORMFLOW_BASE}/public/${FORMFLOW_SLUG}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId,
        responses: body.responses ?? [],
        completion_time_seconds: body.completion_time_seconds ?? 15,
      }),
    });

    const data = await upstreamRes.json().catch(() => ({}));
    if (!upstreamRes.ok) {
      res.status(upstreamRes.status).json({
        success: false,
        error: data?.detail || data?.message || `FormFlow returned ${upstreamRes.status}`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      confirmationId: data.response_id || data.confirmation_id || data.id || 'RECORDED',
      feedbackSubmitted: true,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : 'Unable to reach FormFlow',
    });
  }
}
