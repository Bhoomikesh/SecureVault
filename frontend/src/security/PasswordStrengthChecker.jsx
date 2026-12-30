
import { useMemo, useState } from 'react'
import './PasswordStrengthChecker.css'

function PasswordStrengthChecker() {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const analysis = useMemo(() => {
    if (!password) {
      return {
        score: 0,
        label: 'Not evaluated',
        checks: [],
      }
    }

    const checks = [
      {
        label: 'At least 8 characters',
        passed: password.length >= 8,
      },
      {
        label: 'At least 12 characters',
        passed: password.length >= 12,
      },
      {
        label: 'Contains uppercase letters',
        passed: /[A-Z]/.test(password),
      },
      {
        label: 'Contains lowercase letters',
        passed: /[a-z]/.test(password),
      },
      {
        label: 'Contains numbers',
        passed: /[0-9]/.test(password),
      },
      {
        label: 'Contains special characters',
        passed: /[^A-Za-z0-9]/.test(password),
      },
    ]

    const commonPasswords = [
      'password',
      'password123',
      '12345678',
      'qwerty123',
      'admin123',
    ]

    const isCommon = commonPasswords.includes(
      password.toLowerCase()
    )

    const hasRepeatedCharacters = /(.)\1{3,}/.test(password)

    const hasSequence =
      /0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf/i.test(password)

    let score = checks.filter((check) => check.passed).length

    if (isCommon) score = 0
    if (hasRepeatedCharacters) score -= 1
    if (hasSequence) score -= 1

    score = Math.max(0, Math.min(score, 5))

    let label = 'Very weak'

    if (score >= 5) label = 'Strong'
    else if (score >= 4) label = 'Good'
    else if (score >= 3) label = 'Moderate'
    else if (score >= 2) label = 'Weak'

    return {
      score,
      label,
      checks,
      isCommon,
      hasRepeatedCharacters,
      hasSequence,
    }
  }, [password])

  const strengthColors = [
    '#ef4444',
    '#f97316',
    '#eab308',
    '#84cc16',
    '#22c55e',
    '#16a34a',
  ]

  return (
    <section className="password-checker">
      <div className="password-checker-header">
        <span className="card-eyebrow">PASSWORD SECURITY</span>
        <h2>Password Strength Checker</h2>
        <p>
          Evaluate your password and discover ways to improve
          its strength.
        </p>
      </div>

      <div className="password-input-group">
        <label htmlFor="password-checker-input">
          Enter a password
        </label>

        <div className="password-input-wrapper">
          <input
            id="password-checker-input"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="off"
          />

          <button
            type="button"
            onClick={() => setShowPassword((previous) => !previous)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>

        <span className="password-privacy-note">
          Your password is analyzed locally and is not sent to our server.
        </span>
      </div>

      <div className="password-strength-result" aria-live="polite">
        <div className="strength-result-heading">
          <span>Strength level</span>
          <strong>{analysis.label}</strong>
        </div>

        <div className="strength-meter">
          {strengthColors.map((color, index) => (
            <div
              key={index}
              className="strength-meter-segment"
              style={{
                background:
                  password && index < analysis.score + 1
                    ? color
                    : 'rgba(255,255,255,0.08)',
              }}
            />
          ))}
        </div>
      </div>

      {password && (
        <div className="password-checks">
          <h3>Password requirements</h3>

          {analysis.checks.map((check) => (
            <div className="password-check-item" key={check.label}>
              <span className={check.passed ? 'check-passed' : 'check-failed'}>
                {check.passed ? '✓' : '○'}
              </span>
              <span>{check.label}</span>
            </div>
          ))}

          {analysis.isCommon && (
            <p className="password-warning">
              This password matches a common weak password.
            </p>
          )}

          {analysis.hasRepeatedCharacters && (
            <p className="password-warning">
              Avoid repeating the same character many times.
            </p>
          )}

          {analysis.hasSequence && (
            <p className="password-warning">
              Avoid predictable keyboard or character sequences.
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        className="password-clear-button"
        onClick={() => {
          setPassword('')
          setShowPassword(false)
        }}
        disabled={!password}
      >
        Clear password
      </button>
    </section>
  )
}

export default PasswordStrengthChecker
