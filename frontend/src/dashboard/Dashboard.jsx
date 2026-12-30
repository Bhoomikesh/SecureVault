
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import './Dashboard.css'
import AddAssetForm from './AddAssetForm'
import EditAssetForm from './EditAssetForm'
import PasswordStrengthChecker from '../security/PasswordStrengthChecker'
import PasswordGenerator from '../security/PasswordGenerator'
import WebsiteSecurityChecker from '../website-security/WebsiteSecurityChecker'
import AISecurityAssistant from '../ai-assistant/AISecurityAssistant'
import Activity from './Activity'
import Settings from './Settings'

function Dashboard() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [error, setError] = useState('')
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activities, setActivities] = useState([])
  const [activityLoading, setActivityLoading] = useState(true)
  const [activityCount, setActivityCount] = useState(0)
  const [assetCount, setAssetCount] = useState(0)
const [assetLoading, setAssetLoading] = useState(true)
const [assets, setAssets] = useState([])
const [showAddAsset, setShowAddAsset] = useState(false)
const [editingAsset, setEditingAsset] = useState(null)
const [deletingAssetId, setDeletingAssetId] = useState(null)

  useEffect(() => {
    let mounted = true

    async function loadProfile() {
  const { data, error: userError } = await supabase.auth.getUser()

  if (!mounted) return

  if (userError) {
    setError(userError.message)
  } else {
    setUser(data.user)
  }

  setProfileLoading(false)
}

    loadProfile()

    return () => {
      mounted = false
    }
  }, [])

   useEffect(() => {
    let mounted = true

    async function loadActivities() {
      const { data, count, error: activityError } = await supabase
        .from('security_activity')
        .select('id, event_type, description, created_at', {
          count: 'exact',
        })
        .order('created_at', { ascending: false })
        .limit(10)

      if (!mounted) return

      if (activityError) {
        console.error(
          'Unable to load security activity:',
          activityError
        )
      } else {
        setActivities(data || [])
        setActivityCount(count ?? 0)
      }

      setActivityLoading(false)
    }

    loadActivities()

    return () => {
      mounted = false
    }
  }, [])

useEffect(() => {
  let mounted = true

 async function loadAssets() {
  const { data, count, error: assetError } = await supabase
    .from('protected_assets')
    .select(
      'id, asset_type, name, identifier, description, created_at',
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })

  if (!mounted) return

  if (assetError) {
    console.error('Unable to load protected assets:', assetError)
  } else {
    setAssets(data || [])
    setAssetCount(count ?? 0)
  }

  setAssetLoading(false)
}

  loadAssets()

  return () => {
    mounted = false
  }
}, [])

async function handleDeleteAsset(assetId) {
  if (deletingAssetId) return

  const confirmed = window.confirm(
    'Are you sure you want to delete this asset? This action cannot be undone.'
  )

  if (!confirmed) return

  setDeletingAssetId(assetId)
  setError('')

  try {
    const { data: userData, error: userError } =
      await supabase.auth.getUser()

    if (userError) throw userError

    if (!userData.user) {
      throw new Error('Please log in again.')
    }

    const { error: deleteError } = await supabase
      .from('protected_assets')
      .delete()
      .eq('id', assetId)
      .eq('user_id', userData.user.id)

    if (deleteError) throw deleteError

    setAssets((currentAssets) =>
      currentAssets.filter((asset) => asset.id !== assetId)
    )

    setAssetCount((currentCount) => Math.max(0, currentCount - 1))
  } catch (err) {
    setError(err.message || 'Unable to delete asset.')
  } finally {
    setDeletingAssetId(null)
  }
}

  async function handleLogout() {
    setLoading(true)
    setError('')

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      const { error: activityError } = await supabase
        .from('security_activity')
        .insert([
          {
            user_id: userData.user.id,
            event_type: 'LOGOUT',
            description: 'User logged out successfully',
          },
        ])

      if (activityError) {
        console.error(
          'Logout activity recording failed:',
          activityError
        )
      }

      const { error: logoutError } =
        await supabase.auth.signOut()

      if (logoutError) throw logoutError

      navigate('/login', { replace: true })

    } catch (err) {
      setError(err.message || 'Unable to log out. Please try again.')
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

  const navigationItems = [
  { name: 'Dashboard', icon: '◫' },
  { name: 'Security', icon: '⬡' },
  { name: 'AI Assistant', icon: '✧' },
  { name: 'Activity', icon: '◷' },
  { name: 'Settings', icon: '⚙' },
]

  return (
    <main className="dashboard-layout">

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`dashboard-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <a href="/" className="dashboard-brand">
          <span className="brand-icon">S</span>
          <span>SecureVault</span>
        </a>

        <div className="sidebar-section-label">
          WORKSPACE
        </div>

        <nav className="sidebar-navigation">
          {navigationItems.map((item) => (
            <button
              key={item.name}
              className={`sidebar-nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => {
                setActivePage(item.name)
                setSidebarOpen(false)
              }}
              type="button"
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {profileLoading ? '?' : fullName.charAt(0).toUpperCase()}
            </div>

            <div className="sidebar-user-info">
              <strong>{profileLoading ? 'Loading...' : fullName}</strong>
              <span>Personal account</span>
            </div>
          </div>

          <button
            className="sidebar-logout"
            type="button"
            onClick={handleLogout}
            disabled={loading}
          >
            <span>↪</span>
            {loading ? 'Logging out...' : 'Log out'}
          </button>
        </div>
      </aside>

      <section className="dashboard-main">

        <header className="dashboard-topbar">
          <button
            className="mobile-menu-button"
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            ☰
          </button>

          <div className="topbar-breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>

          <div className="topbar-status">
            <span className="status-dot" />
            All systems operational
          </div>
        </header>

        <div className="dashboard-content">

          <div className="dashboard-heading">
            <div>
              <span className="dashboard-eyebrow">
                YOUR SECURITY SPACE
              </span>

              <h1>
                {activePage === 'Dashboard'
                  ? `Welcome, ${profileLoading ? '...' : fullName.split(' ')[0]}.`
                  : activePage}
              </h1>

              <p>
                {activePage === 'Dashboard'
                  ? 'Here is an overview of your digital security.'
                  : `${activePage} workspace is ready.`}
              </p>
            </div>

            <div className="dashboard-date">
              <span>ACCOUNT STATUS</span>
              <strong>
                <span className="status-dot" /> Active
              </strong>
            </div>
          </div>

{/* SECURITY WORKSPACE */}
{activePage === 'Security' && (
  <div className="security-workspace">
    <PasswordStrengthChecker />
    <PasswordGenerator />
    <WebsiteSecurityChecker />
  </div>
)}

{/* AI ASSISTANT WORKSPACE */}
{activePage === 'AI Assistant' && (
  <AISecurityAssistant />
)}

{/* ACTIVITY WORKSPACE */}
{activePage === 'Activity' && <Activity />}

{/* SETTINGS WORKSPACE */}
{activePage === 'Settings' && <Settings />}

          {error && (
            <p className="dashboard-error" role="alert">
              {error}
            </p>
          )}

          {activePage === 'Dashboard' && (
  <>
    {/* STATISTICS CARDS */}

<div className="dashboard-stats-grid">

          <div className="stat-card">
  <div className="stat-card-top">
    <span>Security overview</span>
    <span className="stat-icon purple">⬡</span>
  </div>

  <h2>Monitoring</h2>

  <p>Your security tools are available.</p>

  <span className="stat-label">
    Checks available in Security
  </span>
</div>
            <div className="stat-card">
  <div className="stat-card-top">
    <span>Protected assets</span>
    <span className="stat-icon blue">◈</span>
  </div>

  <h2>{assetLoading ? '—' : assetCount}</h2>

  <p>
    {assetLoading
      ? 'Loading assets...'
      : assetCount === 1
        ? 'Asset registered'
        : 'Assets registered'}
  </p>

  <span className="stat-label">
    {assetCount > 0 ? 'Asset records available' : 'No assets registered'}
  </span>
</div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span>Recent activity</span>
                <span className="stat-icon green">◷</span>
              </div>
             <h2>{activityLoading ? '—' : activityCount}</h2>

<p>
  {activityLoading
    ? 'Loading activity records...'
    : activityCount === 1
      ? 'Security event recorded'
      : 'Security events recorded'}
</p>

<span className="stat-label">
  {activityCount > 0 ? 'Activity history available' : 'No recent events'}
</span>
            </div>

            <div className="stat-card">
              <div className="stat-card-top">
                <span>Account status</span>
                <span className="stat-icon orange">✓</span>
              </div>
              <h2 className="account-active">Active</h2>
              <p>Your account is registered</p>
              <span className="stat-label">Supabase authenticated</span>
            </div>

          </div>

          {/* ASSET MANAGEMENT */}

<div className="asset-management-header">
  <div>
    <span className="card-eyebrow">ASSET MANAGEMENT</span>
    <h2>Your protected assets</h2>
    <p>Register and manage your digital assets.</p>
  </div>

  <button
    type="button"
    className="add-asset-button"
    onClick={() => setShowAddAsset(true)}
  >
    + Add Asset
  </button>
</div>

{showAddAsset && (
  <AddAssetForm
    onAssetAdded={() => {
      setShowAddAsset(false)
      window.location.reload()
    }}
    onClose={() => setShowAddAsset(false)}
  />
)}

{editingAsset && (
  <EditAssetForm
    asset={editingAsset}
    onAssetUpdated={(updatedAsset) => {
      setAssets((currentAssets) =>
        currentAssets.map((asset) =>
          asset.id === updatedAsset.id ? updatedAsset : asset
        )
      )

      setEditingAsset(null)
    }}
    onClose={() => setEditingAsset(null)}
  />
)}

{/* REGISTERED ASSETS */}

<div className="registered-assets-section">
  <div className="registered-assets-heading">
    <h3>Registered assets</h3>
    <span>{assetCount} total</span>
  </div>

  {assetLoading ? (
    <p>Loading registered assets...</p>
  ) : assets.length === 0 ? (
    <p className="no-assets-message">
      No assets registered yet. Add your first digital asset.
    </p>
  ) : (
    <div className="registered-assets-list">
      {assets.map((asset) => (
        <div className="registered-asset-item" key={asset.id}>
          <div className="registered-asset-icon">
            ◈
          </div>

          <div className="registered-asset-details">
            <strong>{asset.name}</strong>
            <span>{asset.asset_type}</span>

            {asset.identifier && (
              <p>{asset.identifier}</p>
            )}
          </div>

          <span className="asset-created-date">
            {new Date(asset.created_at).toLocaleDateString('en-IN')}
          </span>

<button
  type="button"
  onClick={() => setEditingAsset(asset)}
>
  Edit
</button>

<button
  type="button"
  onClick={() => handleDeleteAsset(asset.id)}
  disabled={deletingAssetId !== null}
>
  {deletingAssetId === asset.id ? 'Deleting...' : 'Delete'}
</button>

        </div>
      ))}
    </div>
  )}
</div>

          {/* ACCOUNT OVERVIEW */}

          <div className="dashboard-card">
            <div className="card-heading">
              <div>
                <span className="card-eyebrow">ACCOUNT OVERVIEW</span>
                <h2>Your profile</h2>
              </div>
              <span className="profile-icon">◉</span>
            </div>

            {profileLoading ? (
              <p>Loading your account information...</p>
            ) : (
              <div className="profile-details">
                <div>
                  <span>Full name</span>
                  <strong>{fullName}</strong>
                </div>

                <div>
                  <span>Email address</span>
                  <strong>{user?.email}</strong>
                </div>

<div>
  <span>Account created</span>
  <strong>{accountCreatedAt}</strong>
</div>

                <div>
                  <span>Account status</span>
                 <strong className="verified-status">
  <span className="status-dot" />
  {user?.email_confirmed_at ? 'Verified' : 'Not verified'}
</strong>
                </div>
              </div>
            )}
          </div>

          {/* WORKSPACE PLACEHOLDER */}




<div className="activity-card">
  <div className="activity-heading">
    <div>
      <span className="card-eyebrow">SECURITY MONITORING</span>
      <h2>Recent security activity</h2>
    </div>

    <span className="activity-live">
      <span className="status-dot" />
      Activity history
    </span>
  </div>

  {activityLoading ? (
    <div className="activity-empty">
      <p>Loading security activity...</p>
    </div>
  ) : activities.length === 0 ? (
    <div className="activity-empty">
      <div className="activity-empty-icon">◷</div>
      <h3>No security activity yet</h3>
      <p>Your security events will appear here.</p>
    </div>
  ) : (
    <div className="activity-list">
      {activities.map((activity) => (
        <div className="activity-item" key={activity.id}>
          <div className={`activity-event-icon ${
            activity.event_type === 'LOGIN' ? 'login-event' : 'logout-event'
          }`}>
            {activity.event_type === 'LOGIN' ? '↪' : '↗'}
          </div>

          <div className="activity-event-details">
            <strong>{activity.event_type}</strong>
            <p>{activity.description}</p>
          </div>

          <time className="activity-timestamp">
            {new Date(activity.created_at).toLocaleString()}
          </time>
        </div>
      ))}
        </div>
  )}
</div>
  </>
)}
        </div>
      </section>
      </main>
  )
}

export default Dashboard
