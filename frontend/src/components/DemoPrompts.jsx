import {useState} from 'react';
import {selectText} from './selectText.js';

export default function DemoPrompts({prompts}) {
  const [copying, setCopying] = useState(false);
  const [feedback, setFeedback] = useState('');

  async function copyPrompt({label, text}, promptText) {
    setCopying(true);
    setFeedback('');
    try {
      await navigator.clipboard.writeText(text);
      setFeedback(`${label} prompt copied.`);
    } catch {
      if (selectText(promptText)) {
        setFeedback('Prompt selected. Use your browser’s copy command.');
      } else {
        setFeedback('Select the prompt text to copy it manually.');
      }
    } finally {
      setCopying(false);
    }
  }

  return (
    <section className="demo-prompts" aria-labelledby="demo-prompts-heading">
      <h2 id="demo-prompts-heading">Prompts to try</h2>
      <ul className="demo-prompt-list">
        {prompts.map(prompt => (
          <li key={prompt.label}>
            <div>
              <strong>{prompt.label}</strong>
              <p tabIndex={-1}>{prompt.text}</p>
            </div>
            <button type="button" className="button button-secondary" disabled={copying}
              aria-label={`Copy prompt for ${prompt.label}`}
              onClick={event => copyPrompt(prompt, event.currentTarget.closest('li')?.querySelector('p'))}>
              Copy prompt
            </button>
          </li>
        ))}
      </ul>
      <p className="demo-copy-status" role="status">{feedback}</p>
    </section>
  );
}
