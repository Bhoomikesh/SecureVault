
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

function EditAssetForm({ asset, onAssetUpdated, onClose }) {
  const [formData, setFormData] = useState({
    asset_type: asset.asset_type,
    name: asset.name,
    identifier: asset.identifier || '',
    description: asset.description || '',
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
        throw new Error('Please log in to edit this asset.')
      }

      const { error: updateError } = await supabase
        .from('protected_assets')
        .update({
          asset_type: formData.asset_type,
          name: formData.name.trim(),
          identifier: formData.identifier.trim() || null,
          description: formData.description.trim() || null,
        })
        .eq('id', asset.id)
        .eq('user_id', userData.user.id)

      if (updateError) throw updateError

      onAssetUpdated?.()
    } catch (err) {
      setError(err.message || 'Unable to update asset.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="add-asset-form" onSubmit={handleSubmit}>
      <h2>Edit asset</h2>

      <label htmlFor="edit_asset_type">Asset type</label>
      <select
        id="edit_asset_type"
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

      <label htmlFor="edit_asset_name">Asset name</label>
      <input
        id="edit_asset_name"
        name="name"
        type="text"
        value={formData.name}
        onChange={handleChange}
        required
      />

      <label htmlFor="edit_asset_identifier">Identifier</label>
      <input
        id="edit_asset_identifier"
        name="identifier"
        type="text"
        value={formData.identifier}
        onChange={handleChange}
      />

      <label htmlFor="edit_asset_description">Description</label>
      <textarea
        id="edit_asset_description"
        name="description"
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
          {saving ? 'Updating...' : 'Update asset'}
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

export default EditAssetForm
