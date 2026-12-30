
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import './Dashboard.css'

function Settings() {
  const [user, setUser] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadAccount() {
      try {
        const { data, error: userError } =
          await supabase.auth.getUser()

        if (userError) throw userError

        setUser(data.user)
      } catch (err) {
        setError(err.message || 'Unable to load account information.')
      } finally {
        setProfileLoading(false)
      }
    }

    loadAccount()
  }, [])

  async function handlePasswordReset() {
    setLoading(true)
    setMessage('')
    setError('')

    try {
      if (!user?.email) {
        throw new Error('Unable to find your account email.')
      }

      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(
          user.email,
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        )

      if (resetError) throw resetError

      setMessage(
        'Password reset link sent to your registered email address.'
      )
    } catch (err) {
      setError(err.message || 'Unable to send password reset email.')
    } finally {
      setLoading(false)
    }
  }

  const fullName =
    user?.user_metadata?.full_name || 'SecureVault User'

  const accountCreatedAt = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Unavailable'

  return (
    <section className="settings-workspace">

      <div className="settings-card">
        <div className="settings-card-heading">
          <div>
            <span className="card-eyebrow">ACCOUNT MANAGEMENT</span>
            <h2>Account information</h2>
            <p>Manage your SecureVault account details.</p>
          </div>
          <span className="settings-icon">◉</span>
        </div>

        {profileLoading ? (
          <p>Loading account information...</p>
        ) : user ? (
          <>
            <div className="settings-info-row">
              <div>
                <span>Full name</span>
                <strong>{fullName}</strong>
              </div>
            </div>

            <div className="settings-info-row">
              <div>
                <span>Registered email</span>
                <strong>{user.email}</strong>
              </div>
            </div>

            <div className="settings-info-row">
              <div>
                <span>Email verification</span>
                <strong>
                  {user.email_confirmed_at
                    ? 'Verified'
                    : 'Not verified'}
                </strong>
              </div>
            </div>

            <div className="settings-info-row">
              <div>
                <span>Account created</span>
                <strong>{accountCreatedAt}</strong>
              </div>
            </div>
          </>
        ) : (
          <p>Account information is unavailable.</p>
        )}
      </div>

      <div className="settings-card">
        <div className="settings-card-heading">
          <div>
            <span className="card-eyebrow">ACCOUNT SECURITY</span>
            <h2>Password management</h2>
            <p>Keep your SecureVault account protected.</p>
          </div>
          <span className="settings-icon">⬡</span>
        </div>

        <div className="settings-action-row">
          <div>
            <strong>Reset your password</strong>
            <p>
              Receive a secure password reset link at your registered email.
            </p>
          </div>

          <button
            type="button"
            className="settings-action-button"
            onClick={handlePasswordReset}
            disabled={loading || profileLoading || !user}
          >
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </div>

        {message && (
          <p className="settings-success" role="status">
            {message}
          </p>
        )}

        {error && (
          <p className="settings-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="settings-card">
        <div className="settings-card-heading">
          <div>
            <span className="card-eyebrow">APPLICATION</span>
            <h2>About SecureVault</h2>
            <p>Your personal digital security workspace.</p>
          </div>
          <span className="settings-icon">✧</span>
        </div>

        <div className="settings-info-row">
          <div>
            <span>Application</span>
            <strong>SecureVault</strong>
          </div>
        </div>

        <div className="settings-info-row">
          <div>
            <span>Version</span>
            <strong>1.0.0</strong>
          </div>
        </div>
      </div>

    </section>
  )
}

export default Settings
