"use client";

import { useState } from "react";
import type { Lesson } from "@/lib/catalog";
import styles from "./classroom.module.css";

const sample = (id: string, title: string, description: string, takeaways: string[]): Lesson => ({
  id: "sample-" + id, title, duration: "", description, takeaways,
});

export const readingSamples = [
  { title: "Course Overview", lessons: [
    sample("overview", "Course Overview", "Explore the learning path from reading strategies to practice activities. Build your reading skills, work through activities and review your answers.", ["Explore the reading sections", "Try a practice question"]),
  ] },
  { title: "Reading Skills", lessons: [
    sample("skimming", "Skimming & Scanning", "Skim a passage to identify its main idea, then scan for a specific name, number or detail. Try summarising a short paragraph in one sentence before looking for supporting details.", ["Skim for the main idea", "Scan for a specific detail"]),
    sample("vocabulary", "Vocabulary in Context", "Use the words around an unfamiliar term to infer its meaning. Look for examples, contrasts and explanations before choosing a possible definition.", ["Find context clues", "Check that a meaning fits the whole sentence"]),
  ] },
  { title: "Practice Activities", lessons: [
    sample("blanks", "Fill in the Blanks", "Read the whole sentence first. Identify whether the missing word needs to be a noun, verb or adjective, then check grammar and meaning together.", ["Identify the required word type", "Check grammar and context"]),
    sample("paragraphs", "Re-order Paragraphs", "Look for a sentence that introduces the topic. Use pronouns, connecting words and references to earlier ideas to work out a logical sequence.", ["Find the opening sentence", "Follow links between ideas"]),
  ] },
  { title: "Practice Test", lessons: [
    sample("test", "Reading Mock Test", "Read the passage and answer the question below. Check your answer to see the explanation and practise finding evidence in the text.", ["Read the passage carefully", "Choose an answer and review the explanation"]),
    sample("review", "Answer Review", "A community library extended its opening hours after students asked for more evening study space. The correct answer is “To give students more time to study.” The students’ request explains why the library changed its hours.", ["Locate evidence in the passage", "Explain why an answer matches the text"]),
  ] },
];

export function ReadingSampleQuestion() {
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const options = ["To replace its morning services", "To give students more time to study", "To reduce the number of books"];
  return (
    <form className={styles.sampleQuiz} onSubmit={event => { event.preventDefault(); setChecked(true); }}>
      <h3>Reading practice</h3>
      <p>A community library extended its opening hours after students asked for more evening study space.</p>
      <fieldset disabled={checked}>
        <legend>Why did the library extend its opening hours?</legend>
        {options.map(option => <label key={option}><input type="radio" name="sample-answer" value={option} checked={answer === option} onChange={() => setAnswer(option)} />{option}</label>)}
      </fieldset>
      {!checked ? <button className={styles.primary} type="submit" disabled={!answer}>Check answer</button> : (
        <div role="status">
          <p><strong>{answer === options[1] ? "Correct." : "Try reviewing the passage."}</strong> The library extended its hours in response to students asking for more evening study space.</p>
          <button className={styles.primary} type="button" onClick={() => { setChecked(false); setAnswer(""); }}>Try again</button>
        </div>
      )}
    </form>
  );
}
