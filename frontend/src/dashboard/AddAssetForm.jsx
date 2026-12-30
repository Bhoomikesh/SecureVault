
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

function AddAssetForm({ onAssetAdded, onClose }) {
  const [formData, setFormData] = useState({
    asset_type: 'Website',
    name: '',
    identifier: '',
    description: '',
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!formData.name.trim()) {
      setError('Please enter an asset name.')
      return
    }

    setSaving(true)

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      if (!userData.user) {
        throw new Error('Please log in to add an asset.')
      }

      const { error: insertError } = await supabase
        .from('protected_assets')
        .insert({
          user_id: userData.user.id,
          asset_type: formData.asset_type,
          name: formData.name.trim(),
          identifier: formData.identifier.trim() || null,
          description: formData.description.trim() || null,
        })

      if (insertError) throw insertError

      setFormData({
        asset_type: 'Website',
        name: '',
        identifier: '',
        description: '',
      })

      onAssetAdded?.()
    } catch (err) {
      setError(err.message || 'Unable to save asset.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="add-asset-form" onSubmit={handleSubmit}>
      <h2>Add a new asset</h2>

      <label htmlFor="asset_type">Asset type</label>
      <select
        id="asset_type"
        name="asset_type"
        value={formData.asset_type}
        onChange={handleChange}
      >
        <option value="Website">Website</option>
        <option value="Domain">Domain</option>
        <option value="Email">Email</option>
        <option value="Device">Device</option>
        <option value="Cloud Service">Cloud Service</option>
      </select>

      <label htmlFor="asset_name">Asset name</label>
      <input
        id="asset_name"
        name="name"
        type="text"
        placeholder="e.g. My Portfolio Website"
        value={formData.name}
        onChange={handleChange}
        required
      />

      <label htmlFor="asset_identifier">Identifier</label>
      <input
        id="asset_identifier"
        name="identifier"
        type="text"
        placeholder="e.g. example.com"
        value={formData.identifier}
        onChange={handleChange}
      />

      <label htmlFor="asset_description">Description</label>
      <textarea
        id="asset_description"
        name="description"
        placeholder="Describe this asset (optional)"
        value={formData.description}
        onChange={handleChange}
        rows={3}
      />

      {error && (
        <p className="asset-form-error" role="alert">
          {error}
        </p>
      )}

      <div className="asset-form-actions">
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save asset'}
        </button>

        <button
          type="button"
          onClick={onClose}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

export default AddAssetForm
