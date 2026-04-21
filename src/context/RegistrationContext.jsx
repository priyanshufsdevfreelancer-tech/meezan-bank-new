import { createContext, useContext, useState } from 'react'

const RegistrationContext = createContext()

export function RegistrationProvider({ children }) {
  const [formData, setFormData] = useState({})
  const [recordId, setRecordId] = useState(null)

  const updateFormData = (newData) => {
    setFormData((prev) => ({ ...prev, ...newData }))
  }

  return (
    <RegistrationContext.Provider value={{ formData, recordId, setRecordId, updateFormData }}>
      {children}
    </RegistrationContext.Provider>
  )
}

export function useRegistration() {
  const context = useContext(RegistrationContext)
  if (!context) {
    throw new Error('useRegistration must be used within a RegistrationProvider')
  }
  return context
}
