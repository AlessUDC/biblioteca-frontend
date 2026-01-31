import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StudentLayout } from './layouts/StudentLayout';
import { StudentHome } from './pages/student/StudentHome';
import { LibrarianLayout } from './layouts/LibrarianLayout';
import { LibrarianDashboard } from './pages/librarian/LibrarianDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect root to student page by default, or maybe a landing page later */}
        <Route path="/" element={<Navigate to="/student" replace />} />

        {/* Student Routes */}
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentHome />} />
        </Route>

        {/* Librarian Routes */}
        <Route path="/librarian" element={<LibrarianLayout />}>
          <Route index element={<LibrarianDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
