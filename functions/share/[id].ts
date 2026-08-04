interface Env {
  FIREBASE_PROJECT_ID?: string
}

function parseFirestoreValue(value: Record<string, unknown>): unknown {
  if ('stringValue' in value) return value.stringValue
  if ('integerValue' in value) return Number(value.integerValue)
  if ('doubleValue' in value) return value.doubleValue
  if ('booleanValue' in value) return value.booleanValue
  if ('mapValue' in value) {
    const fields = (value.mapValue as { fields?: Record<string, unknown> }).fields || {}
    const obj: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(fields)) {
      obj[k] = parseFirestoreValue(v as Record<string, unknown>)
    }
    return obj
  }
  return null
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const shareId = context.params.id as string
  const projectId = context.env.FIREBASE_PROJECT_ID || 'pulse-f7371'
  const origin = new URL(context.request.url).origin

  const ua = context.request.headers.get('User-Agent') || ''
  const isCrawler = /bot|crawler|spider|facebook|twitter|linkedin|whatsapp|slack|discord|telegram/i.test(ua)

  if (!isCrawler) {
    return context.next()
  }

  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/sharedSummaries/${shareId}`,
    )
    if (!res.ok) {
      return new Response('Not found', { status: 404 })
    }

    const doc = await res.json() as { fields: Record<string, unknown> }
    const data = parseFirestoreValue({ mapValue: { fields: doc.fields } }) as {
      userName: string
      photoURL: string | null
      level: number
      summary: {
        month: string
        workoutCount: number
        hours: number
        xp: number
        longestStreak: number
        consistency: number
      }
    }

    const title = `${data.userName}'s ${data.summary.month} Fitness Summary`
    const description = `${data.summary.workoutCount} workouts · ${data.summary.hours}h · Level ${data.level} · ${data.summary.consistency}% consistency`
    const image = data.photoURL || `${origin}/favicon.svg`
    const url = `${origin}/share/${shareId}`

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${image}" />
  <meta http-equiv="refresh" content="0;url=${url}" />
</head>
<body><p>Redirecting...</p></body>
</html>`

    return new Response(html, {
      headers: { 'Content-Type': 'text/html;charset=UTF-8' },
    })
  } catch {
    return context.next()
  }
}
