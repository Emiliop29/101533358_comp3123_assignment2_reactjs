
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function AddEmployee() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    position: '',
    salary: '',
    date_of_joining: '',
    department: ''
  });

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!photo) {
      setPreview('');
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];

    setError('');

    if (!file) {
      setPhoto(null);
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image.');
      setPhoto(null);
      e.target.value = '';
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError('Image must be smaller than 4 MB.');
      setPhoto(null);
      e.target.value = '';
      return;
    }

    setPhoto(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (Number(form.salary) < 0) {
      setError('Salary cannot be negative.');
      return;
    }

    setLoading(true);

    try {
      const employeeData = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        position: form.position.trim(),
        salary: Number(form.salary),
        date_of_joining: form.date_of_joining,
        department: form.department.trim()
      };

      if (photo) {
        const formData = new FormData();

        Object.entries(employeeData).forEach(([key, value]) => {
          formData.append(key, value);
        });

        formData.append('profile_picture', photo);

        await api.post('/emp/employees', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        await api.post('/emp/employees', employeeData);
      }

      navigate('/employees');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to create employee. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">

          <div className="card shadow-sm">
            <div className="card-body p-4">

              <h2 className="fw-bold mb-4">
                Add Employee
              </h2>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                <div className="text-center mb-4">

                  {preview ? (
                    <img
                      src={preview}
                      alt="Employee preview"
                      className="rounded-circle border mb-3"
                      style={{
                        width: '120px',
                        height: '120px',
                        objectFit: 'cover'
                      }}
                    />
                  ) : (
                    <div
                      className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center mx-auto mb-3"
                      style={{
                        width: '120px',
                        height: '120px'
                      }}
                    >
                      No Photo
                    </div>
                  )}

                  <label
                    htmlFor="profile_picture"
                    className="form-label"
                  >
                    Profile Picture
                  </label>

                  <input
                    id="profile_picture"
                    type="file"
                    className="form-control"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhoto}
                  />

                  <small className="text-muted">
                    JPG, PNG or WEBP — Maximum 5 MB
                  </small>

                </div>

                <div className="row g-3">

                  <div className="col-md-6">
                    <label htmlFor="first_name" className="form-label">
                      First Name
                    </label>
                    <input
                      id="first_name"
                      type="text"
                      name="first_name"
                      className="form-control"
                      value={form.first_name}
                      onChange={handleChange}
                      maxLength={50}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="last_name" className="form-label">
                      Last Name
                    </label>
                    <input
                      id="last_name"
                      type="text"
                      name="last_name"
                      className="form-control"
                      value={form.last_name}
                      onChange={handleChange}
                      maxLength={50}
                      required
                    />
                  </div>

                  <div className="col-md-12">
                    <label htmlFor="email" className="form-label">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      className="form-control"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="position" className="form-label">
                      Position
                    </label>
                    <input
                      id="position"
                      type="text"
                      name="position"
                      className="form-control"
                      value={form.position}
                      onChange={handleChange}
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="department" className="form-label">
                      Department
                    </label>
                    <input
                      id="department"
                      type="text"
                      name="department"
                      className="form-control"
                      value={form.department}
                      onChange={handleChange}
                      maxLength={100}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="salary" className="form-label">
                      Salary (CAD)
                    </label>
                    <input
                      id="salary"
                      type="number"
                      name="salary"
                      className="form-control"
                      value={form.salary}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="date_of_joining" className="form-label">
                      Date of Joining
                    </label>
                    <input
                      id="date_of_joining"
                      type="date"
                      name="date_of_joining"
                      className="form-control"
                      value={form.date_of_joining}
                      onChange={handleChange}
                      required
                    />
                  </div>

                </div>

                <div className="d-flex gap-2 mt-4">

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Employee'}
                  </button>

                  <Link
                    to="/employees"
                    className="btn btn-outline-secondary"
                  >
                    Cancel
                  </Link>

                </div>

              </form>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default AddEmployee;
