
import { useState } from 'react'


const CreateRoleModal = ({ isOpen, onClose, onSubmit }) => {
  const [roleName, setRoleName] = useState('')

  if (!isOpen) return null

  const handleSubmit = () => {
    if (roleName.trim()) {
      onSubmit(roleName)
      setRoleName('')
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-dark-800 rounded-lg shadow p-6 w-full max-w-sm">
        <h2 className="text-lg font-semibold mb-4">Create New Role</h2>
        <label htmlFor="roleName">Role Name</label>
        <input
          id="roleName"
          value={roleName}
          onChange={(e) => setRoleName(e.target.value)}
          placeholder="Enter role name"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            className="px-4 py-2 rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded bg-brand-500 text-white hover:bg-brand-600"
            onClick={handleSubmit}
          >
            Create
          </button>
        </div>
      </div>
    </div>
  )
}

export default CreateRoleModal
