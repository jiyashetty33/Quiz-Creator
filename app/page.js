"use client";

import { useEffect, useState } from "react";
import { get, push, ref, set } from "firebase/database";
import { firebaseDatabase, firebaseReady } from "../lib/firebase";

const emptyForm = {
  question: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctAnswer: "A",
};

const optionLabels = ["A", "B", "C", "D"];

export default function Home() {
  const [form, setForm] = useState(emptyForm);
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(firebaseReady);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!firebaseReady || !firebaseDatabase) {
      return;
    }

    async function loadQuestions() {
      try {
        const snapshot = await get(ref(firebaseDatabase, "questions"));
        const savedQuestions = snapshot.exists()
          ? Object.entries(snapshot.val()).map(([id, value]) => ({ id, ...value }))
          : [];

        savedQuestions.sort((first, second) =>
          (second.createdAt || "").localeCompare(first.createdAt || ""),
        );
        setQuestions(savedQuestions);
      } catch (error) {
        setNotice({ type: "error", text: `Could not load questions. ${error.message}` });
      } finally {
        setLoadingQuestions(false);
      }
    }

    loadQuestions();
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function saveQuestion(event) {
    event.preventDefault();
    setNotice(null);

    const cleanedForm = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim()]),
    );
    const missingField = Object.entries(cleanedForm).some(
      ([key, value]) => key !== "correctAnswer" && !value,
    );

    if (missingField) {
      setNotice({ type: "error", text: "Complete the question and all four options first." });
      return;
    }

    if (!firebaseReady || !firebaseDatabase) {
      setNotice({
        type: "error",
        text: "Firebase is not configured yet. Add your project values to .env.local, then restart the dev server.",
      });
      return;
    }

    setSaving(true);
    const questionRecord = {
      question: cleanedForm.question,
      options: {
        A: cleanedForm.optionA,
        B: cleanedForm.optionB,
        C: cleanedForm.optionC,
        D: cleanedForm.optionD,
      },
      correctAnswer: cleanedForm.correctAnswer,
      createdAt: new Date().toISOString(),
    };

    try {
      const questionRef = push(ref(firebaseDatabase, "questions"));
      await set(questionRef, questionRecord);
      setQuestions((current) => [{ id: questionRef.key, ...questionRecord }, ...current]);
      setForm(emptyForm);
      setNotice({ type: "success", text: "Question saved to your Firebase database." });
    } catch (error) {
      setNotice({ type: "error", text: `Question could not be saved. ${error.message}` });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Quizwell home">
          <span className="brand-mark" aria-hidden="true">Q</span>
          <span>quizwell</span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          <a href="#create">Create</a>
          <a href="#questions">Question bank</a>
        </nav>
        <a className="topbar-action" href="#create">New question <span aria-hidden="true">+</span></a>
      </header>

      <section className="intro" id="top">
        <div className="intro-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> YOUR IDEAS, READY TO TEST</p>
          <h1>Make a good<br /><em>question.</em></h1>
          <p className="intro-text">Build a thoughtful question bank, one clear answer at a time.</p>
        </div>
        <div className="intro-note" aria-label="Question bank summary">
          <span className="note-label">YOUR QUESTION BANK</span>
          <strong>{String(questions.length).padStart(2, "0")}</strong>
          <span className="note-foot">{questions.length === 1 ? "question created" : "questions created"}</span>
          <span className="note-decoration" aria-hidden="true">✳</span>
        </div>
      </section>

      {!firebaseReady && (
        <div className="setup-banner" role="status">
          <span className="setup-icon" aria-hidden="true">i</span>
          <p><strong>Connect your Firebase project</strong><br />Add the Realtime Database values to <code>.env.local</code>, then restart the server to save and load questions.</p>
          <a href="#setup">Setup steps <span aria-hidden="true">↗</span></a>
        </div>
      )}

      <div className="workspace-grid">
        <section className="builder-panel" id="create" aria-labelledby="builder-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker">01 / BUILD</p>
              <h2 id="builder-title">Write a question</h2>
            </div>
            <span className="step-badge">NEW</span>
          </div>

          <form onSubmit={saveQuestion}>
            <label className="field-label" htmlFor="question">Question</label>
            <textarea id="question" name="question" placeholder="What would you like to ask?" value={form.question} onChange={updateField} required rows={3} maxLength={500} />
            <div className="answer-heading">
              <span className="field-label">Answer options</span>
              <span className="field-hint">Select the correct answer</span>
            </div>

            <div className="option-fields">
              {optionLabels.map((label) => (
                <label className="option-field" key={label}>
                  <span className={`option-letter${form.correctAnswer === label ? " is-selected" : ""}`}>{label}</span>
                  <input type="text" name={`option${label}`} placeholder={`Write option ${label}`} value={form[`option${label}`]} onChange={updateField} required maxLength={240} />
                  <input className="answer-radio" type="radio" name="correctAnswer" value={label} checked={form.correctAnswer === label} onChange={updateField} aria-label={`Set option ${label} as correct answer`} />
                </label>
              ))}
            </div>

            <div className="form-footer">
              <label className="correct-select-label" htmlFor="correctAnswer">Correct answer</label>
              <select id="correctAnswer" name="correctAnswer" value={form.correctAnswer} onChange={updateField}>
                {optionLabels.map((label) => <option value={label} key={label}>Option {label}</option>)}
              </select>
              <button className="save-button" type="submit" disabled={saving}>
                <span>{saving ? "Saving question" : "Save question"}</span>
                <span className="button-arrow" aria-hidden="true">{saving ? "…" : "↗"}</span>
              </button>
            </div>
          </form>

          {notice && <p className={`notice notice-${notice.type}`} role={notice.type === "error" ? "alert" : "status"}><span aria-hidden="true">{notice.type === "success" ? "✓" : "!"}</span>{notice.text}</p>}
        </section>

        <section className="questions-panel" id="questions" aria-labelledby="questions-title">
          <div className="section-heading question-bank-heading">
            <div>
              <p className="section-kicker">02 / REVIEW</p>
              <h2 id="questions-title">Question bank <span className="count-pill">{questions.length}</span></h2>
            </div>
          </div>

          {loadingQuestions ? (
            <div className="loading-state" role="status"><span className="spinner" /> Loading your questions…</div>
          ) : questions.length === 0 ? (
            <div className="empty-state">
              <span className="empty-symbol" aria-hidden="true">✳</span>
              <h3>No questions yet</h3>
              <p>Your saved questions will show up here.</p>
              <a href="#create">Create your first question <span aria-hidden="true">↗</span></a>
            </div>
          ) : (
            <div className="question-list">
              {questions.map((item, index) => (
                <article className="question-card" key={item.id}>
                  <div className="card-topline">
                    <span className="card-index">Q{String(questions.length - index).padStart(2, "0")}</span>
                    <span className="answer-key"><span aria-hidden="true">✓</span> Answer {item.correctAnswer}</span>
                  </div>
                  <h3>{item.question}</h3>
                  <ul className="answer-list">
                    {optionLabels.map((label) => (
                      <li className={item.correctAnswer === label ? "correct-option" : ""} key={label}>
                        <span className="answer-letter">{label}</span>
                        <span>{item.options?.[label]}</span>
                        {item.correctAnswer === label && <span className="correct-label">CORRECT</span>}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <footer className="page-footer" id="setup">
        <span>QUIZWELL <span aria-hidden="true">✳</span> BUILT FOR BETTER QUESTIONS</span>
        <a href="https://firebase.google.com/docs/database/web/start" target="_blank" rel="noreferrer">Firebase setup guide <span aria-hidden="true">↗</span></a>
      </footer>
    </main>
  );
}