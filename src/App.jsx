// src/App.jsx
import React, { useState, useEffect } from "react";

function App() {
  const [phrases, setPhrases] = useState(() => {
    // Load from localStorage if exists
    const saved = localStorage.getItem("phrases");
    return saved ? JSON.parse(saved) : [];
  });

  const [currentPhrase, setCurrentPhrase] = useState(null);
  const [showTranslation, setShowTranslation] = useState(false);

  useEffect(() => {
    localStorage.setItem("phrases", JSON.stringify(phrases));
  }, [phrases]);

  // Add a new phrase
  function addPhrase(text, translation) {
    const newPhrase = {
      id: Date.now(),
      text,
      translation,
      nextReview: Date.now(),
      interval: 1, // start with 1 day interval
    };
    setPhrases((prev) => [...prev, newPhrase]);
  }

  // Pick next phrase to review (due for review)
  function pickNextPhrase() {
    const now = Date.now();
    const duePhrases = phrases.filter((p) => p.nextReview <= now);
    if (duePhrases.length === 0) {
      setCurrentPhrase(null);
      return;
    }
    setCurrentPhrase(duePhrases[0]);
    setShowTranslation(false);
  }

  // Mark phrase as remembered
  function markRemembered() {
    if (!currentPhrase) return;
    const updatedPhrases = phrases.map((p) => {
      if (p.id === currentPhrase.id) {
        const newInterval = p.interval * 2; // double interval
        return {
          ...p,
          interval: newInterval,
          nextReview: Date.now() + newInterval * 24 * 60 * 60 * 1000,
        };
      }
      return p;
    });
    setPhrases(updatedPhrases);
    pickNextPhrase();
  }

  // Mark phrase as forgotten
  function markForgotten() {
    if (!currentPhrase) return;
    const updatedPhrases = phrases.map((p) => {
      if (p.id === currentPhrase.id) {
        return {
          ...p,
          interval: 1, // reset interval
          nextReview: Date.now() + 24 * 60 * 60 * 1000,
        };
      }
      return p;
    });
    setPhrases(updatedPhrases);
    pickNextPhrase();
  }

  useEffect(() => {
    if (!currentPhrase) {
      pickNextPhrase();
    }
  }, [phrases, currentPhrase]);

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 20 }}>
      <h1>PhraseLoop</h1>

      <PhraseInput onAdd={addPhrase} />

      {currentPhrase ? (
        <div>
          <h2>{currentPhrase.text}</h2>
          {showTranslation ? (
            <p>
              <em>{currentPhrase.translation}</em>
            </p>
          ) : (
            <button onClick={() => setShowTranslation(true)}>
              Show Translation
            </button>
          )}
          <button onClick={markRemembered}>Remembered ✅</button>
          <button onClick={markForgotten}>Forgot ❌</button>
        </div>
      ) : (
        <p>
          No phrases due for review. Add some or wait until next review time.
        </p>
      )}
    </div>
  );
}

function PhraseInput({ onAdd }) {
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim() || !translation.trim()) return;
    onAdd(text.trim(), translation.trim());
    setText("");
    setTranslation("");
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
      <input
        type="text"
        placeholder="Phrase"
        value={text}
        onChange={(e) => setText(e.target.value)}
        required
        style={{ width: "45%", marginRight: "10%" }}
      />
      <input
        type="text"
        placeholder="Translation"
        value={translation}
        onChange={(e) => setTranslation(e.target.value)}
        required
        style={{ width: "45%" }}
      />
      <button type="submit" style={{ marginLeft: 10 }}>
        Add Phrase
      </button>
    </form>
  );
}

export default App;
