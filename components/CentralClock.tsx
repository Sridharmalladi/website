"use client";

import { useEffect, useState } from "react";

export default function CentralClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const time = now
    ? new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago",
        hour: "numeric",
        minute: "2-digit",
      }).format(now)
    : "waiting";

  return (
    <div className="central-clock" aria-label="Current time in Texas">
      <span className="central-clock__label">Texas time</span>
      <time dateTime={now?.toISOString()}>{time}</time>
    </div>
  );
}
