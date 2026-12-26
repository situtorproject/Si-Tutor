"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Course, Lesson } from "@/lib/catalog";
import { useLearningViewer } from "./learning-viewer";
import { courseExpiry, useDemoAccess } from "./course-access";

export function lessonStorageKey(courseSlug: string, userId = "guest") {
  return `si-tutor:user:${userId}:course:${courseSlug}`;
}

export function getCompletedLessons(savedProgress: string, lessonIds: readonly string[]) {
  const validIds = new Set(lessonIds);
  return new Set(savedProgress.split(",").filter((id) => validIds.has(id)));
}

const storageChange = "si-tutor-lesson-storage";
const inMemory = new Map<string, string>();

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(storageChange, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(storageChange, onChange);
  };
}

function readValue(key: string) {
  try {
    return inMemory.get(key) ?? window.localStorage.getItem(key) ?? "";
  } catch {
    return inMemory.get(key) ?? "";
  }
}

function writeValue(key: string, next: string) {
  try {
    window.localStorage.setItem(key, next);
    inMemory.delete(key);
  } catch {
    inMemory.set(key, next);
  }
  window.dispatchEvent(new Event(storageChange));
}

export function useSavedValue(key: string) {
  const value = useSyncExternalStore(subscribe, () => readValue(key), () => "");
  function save(next: string) { writeValue(key, next); }
  return [value, save] as const;
}

const day = 86_400_000;
const historyKey = (userId: string) => `si-tutor:user:${userId}:activity`;
type Visit = { slug: string; lessonId: string; at: number; kind: "opened" | "completed" };

function parseHistory(raw: string, now: number): Visit[] {
  if (!raw) return [];
  try {
    const rows = JSON.parse(raw);
    return Array.isArray(rows) ? rows.filter((row) =>
      row && typeof row.slug === "string" && typeof row.lessonId === "string" &&
      Number.isFinite(row.at) && row.at > now - 30 * day &&
      (row.kind === "opened" || row.kind === "completed")) : [];
  } catch {
    return [];
  }
}

/** Record actual lesson visits, including the first lesson opened by default. */
export function useRecordLesson(userId: string, courseSlug: string, lessonId: string | undefined, completed: boolean) {
  const previous = useRef<{ key: string; completed: boolean } | null>(null);
  useEffect(() => {
    if (!userId || !lessonId) return;
    const prefix = lessonStorageKey(courseSlug, userId);
    const key = `${prefix}:${lessonId}`;
    const sameLesson = previous.current?.key === key;
    if (sameLesson && previous.current?.completed === completed) return;
    previous.current = { key, completed };
    const at = Date.now();
    const history = historyKey(userId);
    const visits = parseHistory(readValue(history), at);
    const match = (visit: Visit) => visit.slug === courseSlug && visit.lessonId === lessonId;
    if (sameLesson && !completed) {
      writeValue(history, JSON.stringify(visits.filter(v => !match(v) || v.kind !== "completed")));
      return;
    }
    const kind = sameLesson ? "completed" : "opened";
    writeValue(`${prefix}:lastVisited`, String(at));
    // Collapse consecutive refreshes, but keep visits on distinct study days.
    if (visits[0] && match(visits[0]) && visits[0].kind === kind &&
        new Date(visits[0].at).toDateString() === new Date(at).toDateString()) visits.shift();
    visits.unshift({ slug: courseSlug, lessonId, at, kind });
    writeValue(history, JSON.stringify(visits.slice(0, 500)));
  }, [userId, courseSlug, lessonId, completed]);
}

type StoredCourse = { current: string; completed: string; visited: string };

export function useLearningOverview(catalog: Course[]) {
  const { user, isMock, mockExpiry } = useLearningViewer();
  const { purchases, loading, now } = useDemoAccess(undefined, true);
  const enrolled = catalog.flatMap(course => {
    const expiry = isMock ? mockExpiry : courseExpiry(purchases, course.slug);
    return user && expiry !== null && expiry > 0 ? [{ course, expiry }] : [];
  });
  // A single subscription works for variable library sizes and existing per-course progress.
  const snapshot = useSyncExternalStore(subscribe, () => JSON.stringify(enrolled.map(({ course }) => {
    const prefix = lessonStorageKey(course.slug, user?.id);
    return {
      current: readValue(`${prefix}:current`),
      completed: readValue(`${prefix}:completed`),
      visited: readValue(`${prefix}:lastVisited`),
    };
  })), () => "[]");
  const saved: StoredCourse[] = JSON.parse(snapshot);
  const [history] = useSavedValue(historyKey(user?.id ?? "guest"));
  const entries = enrolled.map(({ course, expiry }, index) => {
    const state = saved[index];
    const lessons = course.sections.flatMap(section => section.lessons);
    const total = lessons.length;
    const completed = getCompletedLessons(state?.completed ?? "", lessons.map(lesson => lesson.id)).size;
    const lastVisited = Number(state?.visited);
    return {
      course, expiry, active: expiry > now, daysLeft: Math.max(0, Math.ceil((expiry - now) / day)),
      completed, total, percent: total ? Math.round(100 * completed / total) : 0,
      current: lessons.find(lesson => lesson.id === state?.current) ?? lessons[0],
      lastVisited: Number.isFinite(lastVisited) ? lastVisited : 0,
    };
  }).sort((a, b) => Number(b.active) - Number(a.active) || b.lastVisited - a.lastVisited || b.expiry - a.expiry);

  const library = new Map(entries.map(entry => [entry.course.slug, entry.course]));
  const activity: { course: Course; lesson: Lesson; at: number; kind: Visit["kind"] }[] = [];
  for (const visit of parseHistory(history, now)) {
    const course = library.get(visit.slug);
    const lesson = course?.sections.flatMap(section => section.lessons).find(item => item.id === visit.lessonId);
    if (course && lesson) activity.push({ course, lesson, at: visit.at, kind: visit.kind });
  }
  return { entries, activity, now, user, loading: isMock ? false : loading };
}
