
import { useState } from 'react'
import './PasswordGenerator.css'

const characterSets = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}?',
}

function secureRandomIndex(max) {
  const range = 0x100000000
  const limit = Math.floor(range / max) * max
  const randomValues = new Uint32Array(1)

  do {
    window.crypto.getRandomValues(randomValues)
  } while (randomValues[0] >= limit)

  return randomValues[0] % max
}

function secureShuffle(characters) {
  const result = [...characters]

  for (let i = result.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}

function PasswordGenerator() {
  const [length, setLength] = useState(16)
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  })

  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState(false)

  function handleOptionChange(event) {
    const { name, checked } = event.target

    setOptions((previous) => ({
      ...previous,
      [name]: checked,
    }))

    setMessage('')
  }

  function generatePassword() {
    setMessage('')
    setCopied(false)

    const selectedSets = Object.entries(options)
      .filter(([, enabled]) => enabled)
      .map(([name]) => characterSets[name])

    if (selectedSets.length === 0) {
      setMessage('Select at least one character type.')
      return
    }

    if (length < selectedSets.length) {
      setMessage(
        'Increase the length to include every selected character type.'
      )
      return
    }

    try {
      const allCharacters = selectedSets.join('')
      const generatedCharacters = []

      // Include at least one character from every selected set.
      selectedSets.forEach((set) => {
        generatedCharacters.push(
          set[secureRandomIndex(set.length)]
        )
      })

      // Fill the remaining password length.
      while (generatedCharacters.length < length) {
        generatedCharacters.push(
          allCharacters[secureRandomIndex(allCharacters.length)]
        )
      }

      const shuffledPassword = secureShuffle(generatedCharacters).join('')

      setPassword(shuffledPassword)
    } catch {
      setMessage('Secure password generation is unavailable in this browser.')
      setPassword('')
    }
  }

  async function copyPassword() {
    if (!password) return

    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      setMessage('Password copied to clipboard.')
    } catch {
      setCopied(false)
      setMessage('Unable to copy. Please copy the password manually.')
    }
  }

  return (
    <section className="password-generator">
      <div className="password-generator-header">
        <span className="card-eyebrow">PASSWORD SECURITY</span>
        <h2>Secure Password Generator</h2>
        <p>
          Generate strong random passwords using your selected
          character types.
        </p>
      </div>

      <div className="generator-output">
        <label htmlFor="generated-password">
          Generated password
        </label>

        <div className="generator-output-box">
          <input
            id="generated-password"
            type="text"
            value={password}
            placeholder="Your password will appear here"
            readOnly
            autoComplete="off"
          />

          <button
            type="button"
            onClick={copyPassword}
            disabled={!password}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="generator-length">
        <div className="generator-label-row">
          <label htmlFor="password-length">
            Password length
          </label>
          <strong>{length} characters</strong>
        </div>

        <input
          id="password-length"
          type="range"
          min="8"
          max="64"
          value={length}
          onChange={(event) => setLength(Number(event.target.value))}
        />
      </div>

      <div className="generator-options">
        <h3>Character options</h3>

        {[
          { name: 'uppercase', label: 'Uppercase letters (A–Z)' },
          { name: 'lowercase', label: 'Lowercase letters (a–z)' },
          { name: 'numbers', label: 'Numbers (0–9)' },
          { name: 'symbols', label: 'Special characters (!@#$)' },
        ].map((option) => (
          <label className="generator-option" key={option.name}>
            <input
              type="checkbox"
              name={option.name}
              checked={options[option.name]}
              onChange={handleOptionChange}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>

      {message && (
        <p className="generator-message" role="status">
          {message}
        </p>
      )}

      <button
        type="button"
        className="generate-password-button"
        onClick={generatePassword}
      >
        Generate Secure Password
      </button>
    </section>
  )
}

export default PasswordGenerator
