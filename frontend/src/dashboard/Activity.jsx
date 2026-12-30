
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import './Dashboard.css'

function Activity() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  const loadActivities = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      if (!userData.user) {
        throw new Error('Please log in to view your activity.')
      }

      const { data, error: activityError } = await supabase
        .from('security_activity')
        .select('id, event_type, description, metadata, created_at')
        .eq('user_id', userData.user.id)
        .order('created_at', { ascending: false })
        .limit(100)

      if (activityError) throw activityError

      setActivities(data || [])
    } catch (err) {
      setError(err.message || 'Unable to load activity history.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadActivities()
  }, [loadActivities])

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const matchesFilter =
        filter === 'ALL' || activity.event_type === filter

      const searchText = search.trim().toLowerCase()

      const matchesSearch =
        !searchText ||
        activity.event_type?.toLowerCase().includes(searchText) ||
        activity.description?.toLowerCase().includes(searchText)

      return matchesFilter && matchesSearch
    })
  }, [activities, filter, search])

  const loginCount = activities.filter(
    (activity) => activity.event_type === 'LOGIN'
  ).length

  const logoutCount = activities.filter(
    (activity) => activity.event_type === 'LOGOUT'
  ).length

  return (
    <section className="activity-workspace">
      <div className="activity-overview-grid">
        <div className="activity-overview-card">
          <span>Total events</span>
          <strong>{loading ? '—' : activities.length}</strong>
          <p>Recorded activities</p>
        </div>

        <div className="activity-overview-card">
          <span>Successful logins</span>
          <strong>{loading ? '—' : loginCount}</strong>
          <p>Login events</p>
        </div>

        <div className="activity-overview-card">
          <span>Logouts</span>
          <strong>{loading ? '—' : logoutCount}</strong>
          <p>Logout events</p>
        </div>
      </div>

      <div className="activity-card">
        <div className="activity-heading">
          <div>
            <span className="card-eyebrow">SECURITY MONITORING</span>
            <h2>Activity history</h2>
          </div>

          <button
            type="button"
            className="activity-refresh-button"
            onClick={loadActivities}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : '↻ Refresh'}
          </button>
        </div>

        <div className="activity-toolbar">
          <input
            type="search"
            placeholder="Search activity..."
            aria-label="Search activity"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter activity type"
          >
            <option value="ALL">All events</option>
            <option value="LOGIN">Logins</option>
            <option value="LOGOUT">Logouts</option>
          </select>
        </div>

        {error && (
          <div className="activity-error" role="alert">
            {error}
            <button type="button" onClick={loadActivities}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="activity-empty">
            <p>Loading your activity history...</p>
          </div>
        ) : !error && filteredActivities.length === 0 ? (
          <div className="activity-empty">
            <div className="activity-empty-icon">◷</div>
            <h3>No matching activity</h3>
            <p>
              {activities.length === 0
                ? 'Your security events will appear here.'
                : 'Try changing your search or filter.'}
            </p>
          </div>
        ) : !error ? (
          <div className="activity-list">
            {filteredActivities.map((activity) => {
              const isLogin = activity.event_type === 'LOGIN'

              return (
                <div className="activity-item" key={activity.id}>
                  <div
                    className={`activity-event-icon ${
                      isLogin ? 'login-event' : 'logout-event'
                    }`}
                  >
                    {isLogin ? '↪' : '↗'}
                  </div>

                  <div className="activity-event-details">
                    <strong>{activity.event_type}</strong>
                    <p>{activity.description}</p>
                  </div>

                  <time
                    className="activity-timestamp"
                    dateTime={activity.created_at}
                  >
                    {new Date(activity.created_at).toLocaleString('en-IN')}
                  </time>
                </div>
              )
            })}
          </div>
        ) : null}

        <p className="activity-results-count">
          Showing {filteredActivities.length} of {activities.length} events
          (maximum 100 loaded)
        </p>
      </div>
    </section>
  )
}

export default Activity
