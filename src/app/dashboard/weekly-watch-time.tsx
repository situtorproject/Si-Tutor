"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { useWatchDays, watchDateKey } from "@/components/watch-time";
import styles from "./dashboard.module.css";

function timeLabel(seconds: number) {
  if (seconds < 60) return `${Math.floor(seconds)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor(seconds % 3600 / 60)}m`;
}

export function WeeklyWatchTime({ userId, now }: { userId: string; now: number }) {
  const days = useWatchDays(userId);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (start.getDay() + 6) % 7 + weekOffset * 7);
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = watchDateKey(date);
    return { date, key, seconds: days[key] ?? 0 };
  });
  const total = week.reduce((sum, day) => sum + day.seconds, 0);
  const peak = Math.max(...week.map(day => day.seconds));
  const unit = peak >= 3600 ? 3600 : peak >= 60 ? 60 : 1;
  const step = Math.max(1, Math.ceil(peak / unit / 3));
  const ceiling = step * 3 * unit;
  const suffix = unit === 3600 ? "h" : unit === 60 ? "m" : "s";
  const dateLabel = (date: Date) => date.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
  return (
    <section className={`${styles.panel} ${styles.watchPanel}`} aria-labelledby="watch-time-title">
      <h2 id="watch-time-title"><Clock3 size={19} />Weekly Watch Time</h2>
      <div className={styles.watchWeekNav}>
        <span>{dateLabel(start)} – {dateLabel(week[6].date)} {week[6].date.getFullYear()}</span>
        <div>
          <button type="button" aria-label="Previous week" onClick={() => { setWeekOffset(offset => offset - 1); setSelected(null); }}><ChevronLeft size={17} /></button>
          <button type="button" aria-label="Next week" disabled={weekOffset === 0} onClick={() => { setWeekOffset(offset => offset + 1); setSelected(null); }}><ChevronRight size={17} /></button>
        </div>
      </div>
      <div className={styles.watchSummary}><strong>{timeLabel(total)}</strong><span>{weekOffset === 0 ? "watched this week" : "watched in this week"}</span></div>
      <div className={styles.watchChart}>
        <div className={styles.watchAxis} aria-hidden="true">{[3, 2, 1, 0].map(tick => <span key={tick}>{step * tick}{suffix}</span>)}</div>
        <ol className={styles.watchBars}>
          {week.map(day => (
            <li key={day.key}>
              <button type="button" aria-label={`${day.date.toLocaleDateString("en-AU")}, ${timeLabel(day.seconds)} watched`}
                aria-pressed={selected === day.key} onClick={() => setSelected(selected === day.key ? null : day.key)}
                className={styles.watchBarButton}>
                <span className={styles.watchTooltip}>{timeLabel(day.seconds)}</span>
                <span className={styles.watchBar} data-highlight={day.seconds > 0 && day.seconds === peak}
                  style={{ height: `${day.seconds ? Math.max(2, day.seconds / ceiling * 100) : 0}%` }} />
              </button>
              <span className={styles.watchDay}>{day.date.toLocaleDateString("en-AU", { weekday: "short" })}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className={styles.watchHint}>{total ? "Video playback time saved in this browser." : "Play a lesson video to start tracking your watch time."}</p>
      {weekOffset !== 0 && <button className={styles.link} type="button" onClick={() => { setWeekOffset(0); setSelected(null); }}>Back to this week</button>}
    </section>
  );
}
