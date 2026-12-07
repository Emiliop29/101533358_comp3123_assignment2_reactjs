
import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

function EditEmployee() {
  const navigate = useNavigate();
  const { id } = useParams();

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
  const [currentPhoto, setCurrentPhoto] = useState('');
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadEmployee = async () => {
      try {
        const response = await api.get(`/emp/employees/${id}`);

        const employee =
          response.data.employee || response.data;

        setForm({
          first_name: employee.first_name || '',
          last_name: employee.last_name || '',
          email: employee.email || '',
          position: employee.position || '',
          salary: employee.salary ?? '',
          date_of_joining:
            employee.date_of_joining?.slice(0, 10) || '',
          department: employee.department || ''
        });

        setCurrentPhoto(employee.profile_picture || '');
        setLoaded(true);

      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load employee.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadEmployee();
  }, [id]);

  useEffect(() => {
    if (!photo) {
      setPreview(currentPhoto);
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [photo, currentPhoto]);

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

    setSaving(true);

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

        await api.put(`/emp/employees/${id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

      } else {
        await api.put(`/emp/employees/${id}`, employeeData);
      }

      navigate('/employees');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update employee.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary" />
        <p className="mt-3">Loading employee...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">

          <div className="card shadow-sm">
            <div className="card-body p-4">

              <h2 className="fw-bold mb-4">
                Edit Employee
              </h2>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {!loaded ? (
                <Link
                  to="/employees"
                  className="btn btn-secondary"
                >
                  Back to Employees
                </Link>
              ) : (
                <form onSubmit={handleSubmit}>

                  <div className="text-center mb-4">

                    {preview ? (
                      <img
                        src={preview}
                        alt="Employee profile"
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
                      Change Profile Picture
                    </label>

                    <input
                      id="profile_picture"
                      type="file"
                      className="form-control"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhoto}
                    />

                    <small className="text-muted">
                      Leave empty to keep the current photo.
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
                      disabled={saving}
                    >
                      {saving ? 'Updating...' : 'Update Employee'}
                    </button>

                    <Link
                      to="/employees"
                      className="btn btn-outline-secondary"
                    >
                      Cancel
                    </Link>

                  </div>

                </form>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default EditEmployee;
