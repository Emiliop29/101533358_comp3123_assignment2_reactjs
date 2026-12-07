import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <nav className="navbar navbar-dark bg-dark shadow-sm">
      <div className="container">
        <Link
          className="navbar-brand fw-bold"
          to={token ? '/employees' : '/login'}
        >
          Employee Management System
        </Link>

        <div className="d-flex align-items-center gap-3">
          {token ? (
            <>
              <Link
                className="btn btn-outline-light"
                to="/employees"
              >
                Employees
              </Link>

              <button
                className="btn btn-danger"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                className="btn btn-outline-light"
                to="/login"
              >
                Login
              </Link>

              <Link
                className="btn btn-primary"
                to="/signup"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;