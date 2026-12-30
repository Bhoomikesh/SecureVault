import { supabase } from '../lib/supabaseClient'
import { useState } from 'react'
import './WebsiteSecurityChecker.css'


function getDnsStatusLabel(name, value) {
  if (name === 'dmarcPolicy') {
    return value === 'none' ? 'Monitoring' : 'Enforced'
  }

  if (name === 'spfPolicy') {
    return value === 'softfail' || value === 'neutral'
      ? 'Limited'
      : value === 'hardfail'
        ? 'Configured'
        : 'Permissive'
  }

  return value ? 'Configured' : 'Missing'
}



function WebsiteSecurityChecker() {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState(null)
  const [permissionConfirmed, setPermissionConfirmed] = useState(false)

  function validateUrl(value) {
    try {
      const parsedUrl = new URL(value.trim())

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        return null
      }

      if (!parsedUrl.hostname.includes('.')) {
        return null
      }

      if (parsedUrl.username || parsedUrl.password) {
        return null
      }

      return parsedUrl
    } catch {
      return null
    }
  }

  async function handleScan(event) {
    event.preventDefault()

    setError('')
    setResult(null)

    if (!permissionConfirmed) {
  setError('Please confirm that you have permission to scan this website.')
  return
}

    const parsedUrl = validateUrl(url)

    if (!parsedUrl) {
      setError('Enter a valid website URL, such as https://example.com')
      return
    }

    setChecking(true)


try {
  const { data, error } = await supabase.functions.invoke(
    'website-security-scan',
    {
      body: {
        url: parsedUrl.href,
        permissionConfirmed,
      },
    }
  )

  if (error) {
    throw error
  }

  if (!data?.success) {
    setError(data?.message || 'The security scan could not be completed.')
    return
  }

  setResult({
    url: parsedUrl.href,
    ...data,
  })
}

catch (error) {
  console.error('Website security scan error:', error)

  setError(
    error?.message ||
    'Unable to complete the website security scan. Please try again.'
  )
}
 finally {
      setChecking(false)
    }
  }

  return (
    <section className="website-security-checker">
      <div className="website-checker-header">
        <span className="card-eyebrow">WEBSITE SECURITY</span>
        <h2>Website Security Checker</h2>
        <p>
          Enter a website address to begin checking its basic security
          configuration.
        </p>
      </div>

      <form className="website-checker-form" onSubmit={handleScan}>
  <label htmlFor="website-url">
    Website URL
  </label>

  <label className="website-permission-checkbox">
    <input
      type="checkbox"
      checked={permissionConfirmed}
      onChange={(event) =>
        setPermissionConfirmed(event.target.checked)
      }
    />
    <span>
      I confirm that I own this website or have permission to
      assess its security.
    </span>
  </label>

  <div className="website-url-input">
    <input
            id="website-url"
            type="url"
            placeholder="https://example.com"
            value={url}
            onChange={(event) => {
              setUrl(event.target.value)
              setError('')
              setResult(null)
            }}
            autoComplete="url"
            required
          />

          <button type="submit" disabled={checking}>
            {checking ? 'Checking...' : 'Check Website'}
          </button>
        </div>

        <span className="website-checker-note">
          Only scan websites you own or have permission to assess.
        </span>
      </form>

      {error && (
        <p className="website-checker-error" role="alert">
          {error}
        </p>
      )}


{result && (
  <div className="website-basic-result" aria-live="polite">
    <h3>Website Security Results</h3>

    <p>
      <strong>Hostname:</strong> {result.hostname}
    </p>

    <p>
  <strong>SPF / DMARC domain:</strong>{' '}
  {result.registrableDomain}
</p>

    <p>
      <strong>Protocol:</strong> {result.protocol}
    </p>

    <p>
      <strong>Scan status:</strong> {result.scanStatus}
    </p>

    <h4>DNS Lookup Status</h4>

    {Object.entries(result.dnsResults.lookups).map(
      ([type, lookup]) => (
        <p key={type}>
          <strong>{type}:</strong> {lookup.status}
          {lookup.dnsStatus !== null &&
            ` (DNS status: ${lookup.dnsStatus})`}
        </p>
      )
    )}

    <h4>DNS Records Found</h4>

    {Object.entries(result.dnsResults.records).map(
      ([type, records]) => (
        <div key={type}>
          <strong>{type}</strong>

          {records.length > 0 ? (
            <ul>
              {records.map((record, index) => (
                <li key={`${type}-${index}`}>{record}</li>
              ))}
            </ul>
          ) : (
            <p>No records found.</p>
          )}
        </div>
      )
    )}

    <h4>Configuration Summary</h4>


{result.dnsResults.summary.dmarcPolicy && (
  <div className="dmarc-policy-result">
    <strong>DMARC Enforcement Policy:</strong>

    <p>
      {result.dnsResults.summary.dmarcPolicy.toUpperCase()}
    </p>

    <p>
      {result.dnsResults.summary.dmarcPolicy === 'none'
        ? 'Monitoring only. Suspicious emails are not requested to be quarantined or rejected.'
        : result.dnsResults.summary.dmarcPolicy === 'quarantine'
          ? 'Quarantine policy. Receiving servers are requested to quarantine messages that fail DMARC.'
          : 'Reject policy. Receiving servers are requested to reject messages that fail DMARC.'}
    </p>
  </div>
)}


{result.dnsResults.summary.spfPolicy && (
  <div className="spf-policy-result">
    <strong>SPF Policy:</strong>

    <p>
      {result.dnsResults.summary.spfPolicy.toUpperCase()}
    </p>

    <p>
      {result.dnsResults.summary.spfPolicy === 'hardfail'
        ? 'The SPF record uses -all. Senders not authorized by the SPF record should fail SPF checks.'
        : result.dnsResults.summary.spfPolicy === 'softfail'
          ? 'The SPF record uses ~all. Unauthorized senders are marked as likely failures, but this does not require rejection.'
          : result.dnsResults.summary.spfPolicy === 'neutral'
            ? 'The SPF record uses ?all. It makes no definitive statement about unauthorized senders.'
            : 'The SPF record uses +all or all, which permits all senders and provides little SPF protection.'}
    </p>
  </div>
)}



<div className="dns-status-grid">
  {Object.entries(result.dnsResults.summary)
    .filter(([, value]) => typeof value === 'boolean')
    .map(([name, configured]) => (
      <div
        key={name}
        className={`dns-status-card ${
          configured ? 'status-configured' : 'status-missing'
        }`}
      >
        <span className="dns-status-indicator">
          {configured ? 'âœ“' : '!'}
        </span>

        <div>
         <strong>
  {{
    ipv4Found: 'IPv4 Records',
    ipv6Found: 'IPv6 Records',
    caaConfigured: 'CAA Records',
    spfFound: 'SPF Records',
    dmarcFound: 'DMARC Records',
  }[name] || name}
</strong>

          <p>
            {getDnsStatusLabel(name, configured)}
          </p>
        </div>
      </div>
    ))}
</div>


<h4>Overall Security Findings</h4>

<div className="security-findings">
  {result.dnsResults.summary.dmarcPolicy === 'none' && (
    <div className="security-finding finding-warning">
      <strong>DMARC is in monitoring mode</strong>
      <p>
        The domain publishes a DMARC policy of none.
        Consider evaluating quarantine or reject after monitoring
        legitimate email sources.
      </p>
    </div>
  )}

  {result.dnsResults.summary.spfPolicy === 'softfail' && (
    <div className="security-finding finding-warning">
      <strong>SPF uses SoftFail</strong>
      <p>
        The SPF record uses ~all. Unauthorized senders are marked
        as likely failures, but this does not require rejection.
      </p>
    </div>
  )}

  {!result.dnsResults.summary.caaConfigured && (
    <div className="security-finding finding-info">
      <strong>No CAA record found</strong>
      <p>
        No CAA record was returned for the queried domain.
        Consider reviewing whether certificate issuance restrictions
        are appropriate for this domain.
      </p>
    </div>
  )}

  {result.dnsResults.summary.dmarcPolicy === 'reject' &&
    result.dnsResults.summary.spfPolicy === 'hardfail' && (
      <div className="security-finding finding-success">
        <strong>Strong email authentication policies detected</strong>
        <p>
          DMARC uses reject and SPF uses hardfail.
          These are useful email authentication protections.
        </p>
      </div>
    )}
</div>


    <p className="website-pending-note">
      These results describe DNS records only. They do not
      establish that the website is secure or free from vulnerabilities.
    </p>
  </div>
)}

    </section>
  )
}

export default WebsiteSecurityChecker
