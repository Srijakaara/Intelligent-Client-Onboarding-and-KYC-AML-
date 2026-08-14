import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Workbench from './pages/Workbench'
import CaseDecision from './pages/CaseDecision'
import Auditor from './pages/Auditor'
import Executive from './pages/Executive'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        <Route element={<Layout />}>
          <Route path="/workbench" element={<Workbench />} />
          <Route path="/workbench/:caseId" element={<CaseDecision />} />
          <Route path="/auditor" element={<Auditor />} />
          <Route path="/auditor/:caseId" element={<CaseDecision />} />
          <Route path="/executive" element={<Executive />} />
          <Route path="/admin" element={<Admin />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
