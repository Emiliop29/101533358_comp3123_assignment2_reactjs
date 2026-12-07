
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

function ViewEmployee() {
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadEmployee = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get(`/emp/employees/${id}`);

        setEmployee(
          response.data.employee || response.data
        );

      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load employee details.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadEmployee();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC'
    });
  };

  const formatSalary = (salary) => {
    return Number(salary).toLocaleString('en-CA', {
      style: 'currency',
      currency: 'CAD'
    });
  };

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary" />
        <p className="mt-3">Loading employee details...</p>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="container py-5">

        <div className="alert alert-danger">
          {error || 'Employee not found.'}
        </div>

        <Link
          to="/employees"
          className="btn btn-secondary"
        >
          Back to Employees
        </Link>

      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">

          <div className="card shadow-sm">

            <div className="card-header bg-dark text-white p-3">
              <h4 className="mb-0">Employee Details</h4>
            </div>

            <div className="card-body p-4">

              <div className="text-center mb-4">

                {employee.profile_picture ? (
                  <img
                    src={employee.profile_picture}
                    alt={`${employee.first_name} ${employee.last_name}`}
                    className="rounded-circle border mb-3"
                    style={{
                      width: '150px',
                      height: '150px',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  <div
                    className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold"
                    style={{
                      width: '150px',
                      height: '150px',
                      fontSize: '48px'
                    }}
                  >
                    {employee.first_name?.charAt(0)}
                    {employee.last_name?.charAt(0)}
                  </div>
                )}

                <h2 className="fw-bold">
                  {employee.first_name} {employee.last_name}
                </h2>

                <p className="text-muted">
                  {employee.position}
                </p>

                <span className="badge bg-primary">
                  {employee.department}
                </span>

              </div>

              <hr />

              <div className="row g-4 py-3">

                <div className="col-md-6">
                  <small className="text-muted">First Name</small>
                  <p className="fw-semibold">
                    {employee.first_name}
                  </p>
                </div>

                <div className="col-md-6">
                  <small className="text-muted">Last Name</small>
                  <p className="fw-semibold">
                    {employee.last_name}
                  </p>
                </div>

                <div className="col-md-6">
                  <small className="text-muted">Email</small>
                  <p className="fw-semibold text-break">
                    {employee.email}
                  </p>
                </div>

                <div className="col-md-6">
                  <small className="text-muted">Position</small>
                  <p className="fw-semibold">
                    {employee.position}
                  </p>
                </div>

                <div className="col-md-6">
                  <small className="text-muted">Department</small>
                  <p className="fw-semibold">
                    {employee.department}
                  </p>
                </div>

                <div className="col-md-6">
                  <small className="text-muted">Salary</small>
                  <p className="fw-semibold text-success">
                    {formatSalary(employee.salary)}
                  </p>
                </div>

                <div className="col-md-6">
                  <small className="text-muted">
                    Date of Joining
                  </small>
                  <p className="fw-semibold">
                    {formatDate(employee.date_of_joining)}
                  </p>
                </div>

                <div className="col-md-6">
                  <small className="text-muted">
                    Employee ID
                  </small>
                  <p className="fw-semibold text-break">
                    {employee._id}
                  </p>
                </div>

              </div>

              <hr />

              <div className="d-flex flex-wrap gap-2">

                <Link
                  to={`/employees/${id}/edit`}
                  className="btn btn-warning"
                >
                  Edit Employee
                </Link>

                <Link
                  to="/employees"
                  className="btn btn-outline-secondary"
                >
                  Back to Employees
                </Link>

              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

export default ViewEmployee;
