"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, ChevronDown, CircleCheck,
  Clock3, Download, FileText, GraduationCap, ListVideo, LockKeyhole, NotebookPen,
  Maximize, Pause, Play, Volume2, VolumeX,
} from "lucide-react";
import type { Course, Lesson, Subject } from "@/lib/catalog";
import { CourseAccess, useDemoAccess } from "./course-access";
import { useLearningViewer } from "./learning-viewer";
import { getCompletedLessons, lessonStorageKey, useRecordLesson, useSavedValue } from "./lesson-progress";
import styles from "./classroom.module.css";
import { readingSamples, ReadingSampleQuestion } from "./reading-samples";
import { useWatchTracking } from "./watch-time";

type RoomProps = { course: Course; subject: Subject };

export function LearningRoom(props: RoomProps) {
  const { user, isMock, mockExpiry } = useLearningViewer();
  const access = useDemoAccess(props.course.slug, true);
  if (isMock && user) {
    return <LessonContent key={user.id + ":" + props.course.slug} {...props} userId={user.id} expires={mockExpiry} now={access.now} />;
  }
  if (access.loading) return <p role="status" className={styles.message}>Loading your classroom…</p>;
  if (access.active && user && access.expiry !== null) {
    return <LessonContent key={user.id + ":" + props.course.slug} {...props} userId={user.id} expires={access.expiry} now={access.now} />;
  }

  return (
    <section className={styles.message}>
      <LockKeyhole size={30} />
      <h1>{props.course.title}</h1>
      {!user ? (
        <>
          <p>Log in to open your lessons and study files.</p>
          <Link className={styles.primary} href={`/login?next=/courses/${props.course.slug}/learn`}>Log in <ArrowRight size={16} /></Link>
        </>
      ) : (
        <>
          <p>{access.expired ? "Your course access has ended." : "You need access to this course to open its lessons."}</p>
          <CourseAccess slug={props.course.slug} />
        </>
      )}
    </section>
  );
}

function LessonMedia({ lesson, cover }: { lesson: Lesson; cover: string }) {
  const { user } = useLearningViewer();
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  useWatchTracking(user?.id ?? "", videoRef);
  const frameRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playerError, setPlayerError] = useState("");
  const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    setPlayerError("");
    if (!video.paused) video.pause();
    else {
      try { await video.play(); }
      catch { setPlayerError("Playback could not start. Please try again."); }
    }
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (frameRef.current?.requestFullscreen) await frameRef.current.requestFullscreen();
      else {
        const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
        video?.webkitEnterFullscreen?.();
      }
    } catch { setPlayerError("Fullscreen is unavailable in this browser."); }
  }
  return (
    <section aria-label="Lesson video">
      <div className={styles.media} ref={frameRef}>
        <video ref={videoRef} playsInline preload="metadata"
          src="/videos/classroom-demo.mp4" poster={cover}
          aria-label={`Lesson video — ${lesson.title}`}
          onClick={() => void togglePlayback()}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={event => setPosition(event.currentTarget.currentTime)}
          onLoadedMetadata={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
          onVolumeChange={event => { setVolume(event.currentTarget.volume); setMuted(event.currentTarget.muted); }}
          onError={() => setFailed(true)}>
          Your browser does not support video playback.
        </video>
        <div className={styles.videoControls} role="group" aria-label="Video controls">
          <input className={styles.videoSeek} type="range" min={0} max={duration || 1} step={0.1}
            value={position} disabled={!duration} aria-label="Seek video" aria-valuetext={clock(position)}
            onChange={event => { if (videoRef.current) videoRef.current.currentTime = Number(event.target.value); }} />
          <div className={styles.videoToolbar}>
            <button type="button" aria-label={playing ? "Pause video" : "Play video"} onClick={() => void togglePlayback()}>
              {playing ? <Pause size={19} /> : <Play size={19} />}
            </button>
            <span className={styles.videoTime}>{clock(position)} / {clock(duration)}</span>
            <div className={styles.videoVolume}>
              <button type="button" aria-label={muted || volume === 0 ? "Unmute video" : "Mute video"}
                onClick={() => {
                  const video = videoRef.current;
                  if (!video) return;
                  if (video.muted || video.volume === 0) { video.muted = false; if (!video.volume) video.volume = 0.5; }
                  else video.muted = true;
                }}>
                {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input type="range" min={0} max={1} step={0.01} value={muted ? 0 : volume}
                aria-label="Volume" aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)} percent`}
                onChange={event => {
                  if (videoRef.current) { videoRef.current.volume = Number(event.target.value); videoRef.current.muted = false; }
                }} />
            </div>
            <button type="button" aria-label="Toggle fullscreen" onClick={() => void toggleFullscreen()}><Maximize size={19} /></button>
          </div>
        </div>
        {failed && <p className={styles.videoError} role="alert">The video couldn't load. <button type="button" onClick={() => { setFailed(false); videoRef.current?.load(); }}>Retry</button></p>}
        {playerError && <p className={styles.videoError} role="alert">{playerError}</p>}
      </div>
    </section>
  );
}

function LessonNotes({ storageKey }: { storageKey: string }) {
  const [savedNote, saveNote] = useSavedValue(storageKey);
  const [draft, setDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <form className={styles.notes} onSubmit={(event) => {
      event.preventDefault();
      saveNote(draft ?? savedNote);
      setDraft(null);
      setSaved(true);
    }}>
      <label htmlFor="lesson-notes">Your notes</label>
      <textarea
        id="lesson-notes" rows={5} maxLength={4000}
        value={draft ?? savedNote}
        onChange={(event) => { setDraft(event.target.value); setSaved(false); }}
        placeholder="Write down what you want to remember."
      />
      <div>
        <button className={styles.primary} type="submit">Save notes</button>
        <span role="status">{saved ? "Notes saved in this browser." : "Stored in this browser."}</span>
      </div>
    </form>
  );
}

function CourseDetails({ course, subject, expires }: RoomProps & { expires: number }) {
  const count = course.sections.reduce((total, section) => total + section.lessons.length, 0);
  const expiryDate = new Date(expires).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
  const questions = [
    {
      question: "What will I learn in this course?",
      answer: course.description,
    },
    {
      question: "How long can I access my course?",
      answer: `Standard access lasts 90 days from purchase. Your current access ends on ${expiryDate}. You can revisit lessons and download their available study files while your access is active.`,
    },
    {
      question: "How do I track my progress?",
      answer: "Select Mark as complete when you finish a lesson. Your course progress updates automatically, and you can return to your latest lesson from your dashboard. Progress, recent activity and personal notes are currently saved in this browser.",
    },
    {
      question: "Where can I find study materials?",
      answer: "Open Lesson files beside the lesson to download the study notes and any additional files attached to that lesson. Use My notes to write and save your own notes.",
    },
  ];
  return (
    <div className={styles.courseDetails}>
      <section aria-labelledby="about-course-title">
        <p className={styles.label}>ABOUT YOUR COURSE</p>
        <h3 id="about-course-title">{course.title}</h3>
        <div className={styles.courseAuthor}><GraduationCap size={19} /><span>Created by <strong>Dr Charl</strong></span></div>
        <p>{course.description}</p>
        <dl className={styles.detailTiles}>
          <div><dt><Clock3 size={16} />Course duration</dt><dd>{course.duration}</dd></div>
          <div><dt><BookOpen size={16} />Lessons</dt><dd>{count} {count === 1 ? "lesson" : "lessons"}</dd></div>
          <div><dt><CalendarDays size={16} />Standard access</dt><dd>90 days</dd></div>
        </dl>
      </section>
      {course.outcomes.length > 0 && (
        <section aria-labelledby="learning-outcomes-title">
          <h3 id="learning-outcomes-title">What you’ll learn</h3>
          <ul className={styles.courseOutcomes}>
            {course.outcomes.map(outcome => <li key={outcome}><CircleCheck size={17} /><span>{outcome}</span></li>)}
          </ul>
        </section>
      )}
      <section className={styles.courseGuide} aria-labelledby="course-guide-title">
        <GraduationCap size={25} />
        <div><h3 id="course-guide-title">Learn at your own pace</h3><p>Explore {subject.name} with lesson overviews, downloadable study notes and a personal notebook. Revisit any available lesson before your access expires.</p></div>
      </section>
      <section className={styles.faq} aria-labelledby="course-faq-title">
        <h3 id="course-faq-title">Frequently asked questions</h3>
        {questions.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}<ChevronDown size={17} /></summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
      <div className={styles.courseSupport}><span>Need help with your course?</span><a href="mailto:info@situtor.com.au">Contact SI Tutor <ArrowRight size={15} /></a></div>
    </div>
  );
}

function LessonContent({ course, subject, userId, expires, now }: RoomProps & { userId: string; expires: number; now: number }) {
  const [showNotes, setShowNotes] = useState(false);
  const [showOutline, setShowOutline] = useState(false);
  const [sampleLesson, setSampleLesson] = useState<Lesson | null>(null);
  const player = useRef<HTMLElement>(null);
  const lessons = course.sections.flatMap((section) => section.lessons);
  const keyPrefix = lessonStorageKey(course.slug, userId);
  const [savedProgress, saveProgress] = useSavedValue(`${keyPrefix}:completed`);
  const completed = getCompletedLessons(savedProgress, lessons.map(({ id }) => id));
  const progress = lessons.length ? Math.round(completed.size / lessons.length * 100) : 0;
  const [savedLesson, saveLesson] = useSavedValue(`${keyPrefix}:current`);
  const index = Math.max(0, lessons.findIndex(({ id }) => id === savedLesson));
  const lesson = sampleLesson ?? lessons[index];
  const done = Boolean(lesson && completed.has(lesson.id));
  useRecordLesson(userId, course.slug, sampleLesson ? undefined : lesson?.id, done);

  if (!lesson) return (
    <section className={styles.message}>
      <BookOpen size={30} />
      <h1>{course.title}</h1>
      <p>This course has no published lessons yet.</p>
      <Link className={styles.primary} href="/my-courses">My courses <ArrowRight size={16} /></Link>
    </section>
  );

  const daysLeft = Math.ceil((expires - now) / 86_400_000);
  const numberById = new Map(lessons.map(({ id }, i) => [id, i + 1]));
  const completionButton = (
    <button type="button" className={styles.primary} aria-pressed={done}
      onClick={() => {
        const next = new Set(completed);
        if (done) next.delete(lesson.id);
        else next.add(lesson.id);
        saveProgress([...next].join(","));
      }}>
      <CircleCheck size={18} /> {done ? "Completed" : "Mark as complete"}
    </button>
  );

  function selectLesson(next: Lesson) {
    setSampleLesson(null);
    saveLesson(next.id);
    setShowNotes(false);
    setShowOutline(false);
    requestAnimationFrame(() => {
      player.current?.focus({ preventScroll: true });
      player.current?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div className={styles.workspace}>
      <nav className={styles.outline} aria-label="Course content">
        <div className={styles.courseInfo}>
          <p className={styles.label}>{subject.name}</p>
          <h1>{course.title}</h1>
          <p className={styles.meta}>
            <BookOpen size={15} /> {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
            <Clock3 size={15} /> {course.duration}
          </p>
        </div>
        <button type="button" className={styles.toggle} aria-controls="lesson-list" aria-expanded={showOutline} onClick={() => setShowOutline(!showOutline)}>
          <ListVideo size={18} /> Course content <ChevronDown size={16} />
        </button>
        <div id="lesson-list" className={styles.list} data-expanded={showOutline}>
          <h2>Course content</h2>
          {course.sections.map((section, sectionIndex) => (
            <details key={sectionIndex} open={section.lessons.some(({ id }) => id === lesson.id)}>
              <summary>{section.title} <ChevronDown size={16} /></summary>
              <ol>
                {section.lessons.map((item) => (
                  <li key={item.id}>
                    <button type="button" aria-current={!sampleLesson && item.id === lesson.id ? "step" : undefined} onClick={() => selectLesson(item)}>
                      <span className={styles.number}>
                        {completed.has(item.id) ? <Check size={15} aria-label="Completed" /> : numberById.get(item.id)}
                      </span>
                      <span>{item.title}</span>
                      <small>{item.duration}</small>
                    </button>
                  </li>
                ))}
              </ol>
            </details>
          ))}
          {course.slug === "pte-reading" && (
            <div className={styles.sampleOutline}>
              {readingSamples.map(section => (
                <details key={section.title} open>
                  <summary>{section.title}<ChevronDown size={16} /></summary>
                  <ol>{section.lessons.map(item => (
                    <li key={item.id}>
                      <button type="button" aria-current={sampleLesson?.id === item.id ? "step" : undefined} onClick={() => {
                        setSampleLesson(item); setShowNotes(false); setShowOutline(false);
                        requestAnimationFrame(() => { player.current?.focus({ preventScroll: true }); player.current?.scrollIntoView({ block: "start" }); });
                      }}>
                        <span className={styles.number}><Play size={12} /></span><span>{item.title}</span>
                      </button>
                    </li>
                  ))}</ol>
                </details>
              ))}
              <div className={styles.practiceCard}>
                <h3>Practice Test</h3><p>Practise reading and review your answer.</p>
                <button type="button" onClick={() => {
                  setSampleLesson(readingSamples[3].lessons[0]); setShowNotes(false); setShowOutline(false);
                  requestAnimationFrame(() => player.current?.scrollIntoView({ block: "start" }));
                }}>Start Practice <ArrowRight size={15} /></button>
              </div>
            </div>
          )}
        </div>
      </nav>

      <article className={styles.lesson} aria-labelledby="lesson-title" tabIndex={-1} ref={player}>
        <LessonMedia key={lesson.id} lesson={lesson} cover={course.cover} />
        <div className={styles.body}>
          <div className={styles.lessonMeta}>
            <span className={styles.label}>{sampleLesson ? "Reading practice" : `Lesson ${index + 1} of ${lessons.length}`}</span>
            {!sampleLesson && <span className={styles.meta}><Clock3 size={15} /> {lesson.duration}</span>}
          </div>
          <h2 id="lesson-title">{lesson.title}</h2>
          <div className={styles.tabs} role="group" aria-label="Lesson resources">
            <button type="button" aria-pressed={!showNotes} onClick={() => setShowNotes(false)}><BookOpen size={17} /> Overview</button>
            <button type="button" aria-pressed={showNotes} onClick={() => setShowNotes(true)}><NotebookPen size={17} /> My notes</button>
          </div>
          <div hidden={showNotes}>
            <p>{lesson.description}</p>
            {sampleLesson?.id === "sample-test" && <ReadingSampleQuestion />}
            {lesson.takeaways.length > 0 && (
              <>
                <h3>Key takeaways</h3>
                <ul>
                  {lesson.takeaways.map((takeaway) => <li key={takeaway}><CircleCheck size={17} /> {takeaway}</li>)}
                </ul>
              </>
            )}
          </div>
          <div hidden={!showNotes}>
            <LessonNotes key={lesson.id} storageKey={`${keyPrefix}:note:${lesson.id}`} />
          </div>
          {sampleLesson ? <div className={styles.sampleProgressNote}><button type="button" onClick={() => selectLesson(lessons[index])}>Back to course lesson <ArrowRight size={15} /></button></div> : completionButton}
          {!sampleLesson && lessons.length > 1 && (
            <nav className={styles.steps} aria-label="Lesson navigation">
              <button type="button" disabled={index === 0} onClick={() => selectLesson(lessons[index - 1])}>
                <ArrowLeft size={16} /> Previous
              </button>
              <button type="button" disabled={index === lessons.length - 1} onClick={() => selectLesson(lessons[index + 1])}>
                Next lesson <ArrowRight size={16} />
              </button>
            </nav>
          )}
        </div>
        <CourseDetails course={course} subject={subject} expires={expires} />
      </article>

      <aside className={styles.rail} aria-label="Learning details">
        <section className={styles.progress}>
          <h2>Your progress</h2>
          <div className={styles.tally} aria-live="polite">
            <strong>{progress}%</strong>
            <span>{completed.size} of {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"} complete</span>
          </div>
          <progress aria-label="Course progress" value={progress} max={100} />
          <div className={styles.access} data-urgent={daysLeft <= 14}>
            <CalendarDays size={19} />
            <div>
              <strong>{daysLeft} {daysLeft === 1 ? "day" : "days"} left</strong>
              <p>Expires <time dateTime={new Date(expires).toISOString()}>{new Date(expires).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}</time></p>
            </div>
          </div>
          {!sampleLesson && completionButton}
        </section>
        <section className={styles.files}>
          <h2>Lesson files</h2>
          <a download={lesson.id + "-study-notes.txt"}
            href={"data:text/plain;charset=utf-8," + encodeURIComponent([lesson.title, lesson.description, ...lesson.takeaways].join("\n\n"))}>
            <FileText size={19} /> Study notes (.txt) <Download size={16} />
          </a>
          {lesson.files?.map((file) => (
            <a key={file.url} href={file.url} target="_blank" rel="noreferrer">
              <FileText size={19} /> {file.name} <Download size={16} />
            </a>
          ))}
        </section>
        <section className={styles.publisher} aria-labelledby="publisher-title">
          <h2 id="publisher-title">Publisher</h2>
          <div className={styles.publisherIdentity}>
            <span className={styles.publisherAvatar} aria-hidden="true">DC</span>
            <div><h3>Dr Charl</h3><span>SI Tutor · {subject.name}</span></div>
          </div>
          <p className={styles.publisherBio}>Explore {subject.name} with Dr Charl on SI Tutor, with lessons and study materials to support your learning.</p>
          <ul className={styles.publisherFacts}>
            <li><GraduationCap size={15} /><span>{subject.name}</span></li>
            <li><BookOpen size={15} /><span>{lessons.length} {lessons.length === 1 ? "lesson" : "lessons"} in this course</span></li>
            <li><Clock3 size={15} /><span>{course.duration} course duration</span></li>
            <li><CalendarDays size={15} /><span>90 days standard access</span></li>
          </ul>
        </section>
      </aside>
    </div>
  );
}
