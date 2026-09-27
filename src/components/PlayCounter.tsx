'use client'

import { useEffect, useRef } from 'react'

export default function PlayCounter({ gameId }: { gameId: string }) {
  const counted = useRef(false)

  useEffect(() => {
    if (counted.current) return
    counted.current = true

    void fetch(`/api/games/${gameId}/play`, {
      method: 'POST',
      keepalive: true,
    }).catch(() => {
      // Counting is best-effort and must never interrupt a child's game.
    })
  }, [gameId])

  return null
}
