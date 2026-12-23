import { Route, Routes } from 'react-router-dom'
import Shell from './components/Shell'
import HomePage from './pages/HomePage'
import DocPage from './pages/DocPage'
import SectionPage from './pages/SectionPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/docs/:id" element={<DocPage />} />
        <Route path="/section/:id" element={<SectionPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Shell>
  )
}
