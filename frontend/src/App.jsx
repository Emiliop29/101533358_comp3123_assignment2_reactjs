
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Signup from './pages/Signup';
import EmployeeList from './pages/EmployeeList';
import AddEmployee from './pages/AddEmployee';
import EditEmployee from './pages/EditEmployee';
import ViewEmployee from './pages/ViewEmployee';

function App() {
  const location = useLocation();
  const token = localStorage.getItem('token');

  return (
    <>
      <Navbar key={location.pathname} />

      <main>
        <Routes>

          <Route
            path="/"
            element={
              <Navigate
                to={token ? '/employees' : '/login'}
                replace
              />
            }
          />

          <Route
            path="/login"
            element={
              token
                ? <Navigate to="/employees" replace />
                : <Login />
            }
          />

          <Route
            path="/signup"
            element={
              token
                ? <Navigate to="/employees" replace />
                : <Signup />
            }
          />

          <Route
            path="/employees"
            element={
              <ProtectedRoute>
                <EmployeeList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/employees/add"
            element={
              <ProtectedRoute>
                <AddEmployee />
              </ProtectedRoute>
            }
          />

          <Route
            path="/employees/:id"
            element={
              <ProtectedRoute>
                <ViewEmployee />
              </ProtectedRoute>
            }
          />

          <Route
            path="/employees/:id/edit"
            element={
              <ProtectedRoute>
                <EditEmployee />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </main>
    </>
  );
}

export default App;
