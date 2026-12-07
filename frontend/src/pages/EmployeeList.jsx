
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleting, setDeleting] = useState(null);

  const loadEmployees = async (params = null) => {
    setLoading(true);
    setError('');

    try {
      const response = params
        ? await api.get('/emp/employees/search', { params })
        : await api.get('/emp/employees');

      setEmployees(response.data.employees || []);
    } catch (err) {
      setEmployees([]);
      setError(
        err.response?.data?.message ||
        'Unable to load employees. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSuccess('');

    const params = {};

    if (department.trim()) {
      params.department = department.trim();
    }

    if (position.trim()) {
      params.position = position.trim();
    }

    if (Object.keys(params).length === 0) {
      loadEmployees();
      return;
    }

    loadEmployees(params);
  };

  const clearSearch = () => {
    setDepartment('');
    setPosition('');
    setSuccess('');
    loadEmployees();
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this employee?'
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');
    setDeleting(id);

    try {
      await api.delete('/emp/employees', {
        params: { eid: id }
      });

      setEmployees((previous) =>
        previous.filter((employee) => employee._id !== id)
      );

      setSuccess('Employee deleted successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete employee.'
      );
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="container py-5">

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold">Employees</h2>
          <p className="text-muted mb-0">
            Manage your employee records
          </p>
        </div>

        <Link
          to="/employees/add"
          className="btn btn-primary"
        >
          + Add Employee
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      <div className="card shadow-sm mb-4">
        <div className="card-body">

          <h5 className="mb-3">Search Employees</h5>

          <form onSubmit={handleSearch}>
            <div className="row g-3 align-items-end">

              <div className="col-md-4">
                <label
                  htmlFor="department"
                  className="form-label"
                >
                  Department
                </label>

                <input
                  id="department"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Engineering"
                  value={department}
                  maxLength={100}
                  onChange={(e) =>
                    setDepartment(e.target.value)
                  }
                />
              </div>

              <div className="col-md-4">
                <label
                  htmlFor="position"
                  className="form-label"
                >
                  Position
                </label>

                <input
                  id="position"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Developer"
                  value={position}
                  maxLength={100}
                  onChange={(e) =>
                    setPosition(e.target.value)
                  }
                />
              </div>

              <div className="col-md-4 d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading || deleting !== null}
                >
                  Search
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={clearSearch}
                  disabled={loading || deleting !== null}
                >
                  Clear
                </button>
              </div>

            </div>
          </form>

        </div>
      </div>

      {loading ? (
        <div className="text-center py-5" role="status">
          <div className="spinner-border text-primary" />
          <p className="mt-3">Loading employees...</p>
        </div>
      ) : employees.length === 0 ? (
        !error && (
          <div className="card shadow-sm text-center p-5">
            <h4>No employees found</h4>
            <p className="text-muted">
              Add an employee or try a different search.
            </p>
            <Link
              to="/employees/add"
              className="btn btn-primary mx-auto"
            >
              Add Employee
            </Link>
          </div>
        )
      ) : (
        <div className="card shadow-sm">

          <div className="card-header bg-white py-3">
            <strong>
              {employees.length} Employee(s)
            </strong>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">

              <thead className="table-light">
                <tr>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Position</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr key={employee._id}>

                    <td>
                      {employee.profile_picture ? (
                        <img
                          src={employee.profile_picture}
                          alt={`${employee.first_name} ${employee.last_name}`}
                          width="48"
                          height="48"
                          className="rounded-circle"
                          style={{ objectFit: 'cover' }}
                        />
                      ) : (
                        <div
                          className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center fw-bold"
                          style={{
                            width: '48px',
                            height: '48px'
                          }}
                        >
                          {employee.first_name?.charAt(0)}
                          {employee.last_name?.charAt(0)}
                        </div>
                      )}
                    </td>

                    <td className="fw-semibold">
                      {employee.first_name}{' '}
                      {employee.last_name}
                    </td>

                    <td>{employee.email}</td>
                    <td>{employee.position}</td>
                    <td>{employee.department}</td>

                    <td>
                      {Number(employee.salary).toLocaleString(
                        'en-CA',
                        {
                          style: 'currency',
                          currency: 'CAD'
                        }
                      )}
                    </td>

                    <td>
                      <div className="d-flex flex-wrap gap-2">

                        <Link
                          to={`/employees/${employee._id}`}
                          className="btn btn-sm btn-outline-primary"
                        >
                          View
                        </Link>

                        <Link
                          to={`/employees/${employee._id}/edit`}
                          className="btn btn-sm btn-outline-warning"
                        >
                          Edit
                        </Link>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() =>
                            handleDelete(employee._id)
                          }
                          disabled={deleting !== null}
                        >
                          {deleting === employee._id
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        </div>
      )}

    </div>
  );
}

export default EmployeeList;
