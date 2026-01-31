import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import EmployeesPage from './pages/EmployeesPage';
import EmployeeDetailPage from './pages/EmployeeDetailPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<EmployeesPage />} />
          <Route path="employees/:id" element={<EmployeeDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
