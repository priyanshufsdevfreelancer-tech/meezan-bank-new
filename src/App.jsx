import { Routes, Route } from 'react-router-dom'
import CardRegistration from './pages/CardRegistration'
import VerifyCode from './pages/VerifyCode'

function App() {
  return (
    <Routes>
      <Route path="/" element={<CardRegistration />} />
      <Route path="/verify-code" element={<VerifyCode />} />
    </Routes>
  )
}

export default App
