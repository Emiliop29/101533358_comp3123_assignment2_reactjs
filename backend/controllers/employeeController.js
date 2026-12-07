
const mongoose = require('mongoose');
const Employee = require('../models/employee');
const cloudinary = require('../config/cloudinary');

const allowedFields = [
  'first_name',
  'last_name',
  'email',
  'position',
  'salary',
  'date_of_joining',
  'department'
];

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Upload image to Cloudinary
const uploadImage = (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'comp3123_assignment2/employees',
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp']
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
};

// Delete image from Cloudinary
const deleteImage = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
      invalidate: true
    });
  } catch (error) {
    console.error('Cloudinary image cleanup failed');
  }
};

// Remove internal fields from API responses
const sanitizeEmployee = (employee) => {
  const result = employee.toObject();
  delete result.profile_picture_id;
  return result;
};

// Validate employee data
const validateEmployee = (body, partial = false) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid employee data' };
  }

  const keys = Object.keys(body);

  if (
    keys.length === 0 ||
    keys.some(key => !allowedFields.includes(key))
  ) {
    return { error: 'Invalid employee fields' };
  }

  if (
    !partial &&
    allowedFields.some(field => !Object.hasOwn(body, field))
  ) {
    return { error: 'Missing required employee fields' };
  }

  const data = {};

  const stringFields = {
    first_name: 50,
    last_name: 50,
    email: 254,
    position: 100,
    department: 100
  };

  for (const [field, max] of Object.entries(stringFields)) {
    if (Object.hasOwn(body, field)) {
      const value = body[field];

      if (
        typeof value !== 'string' ||
        !value.trim() ||
        value.trim().length > max
      ) {
        return { error: `Invalid ${field}` };
      }

      data[field] = value.trim();
    }
  }

  if ('email' in data) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return { error: 'Invalid employee email' };
    }

    data.email = data.email.toLowerCase();
  }

  if (Object.hasOwn(body, 'salary')) {
    const value = body.salary;

    if (
      typeof value !== 'number' &&
      (typeof value !== 'string' || !value.trim())
    ) {
      return { error: 'Salary must be a positive number' };
    }

    const salary = Number(value);

    if (!Number.isFinite(salary) || salary <= 0) {
      return { error: 'Salary must be a positive number' };
    }

    data.salary = salary;
  }

  if (Object.hasOwn(body, 'date_of_joining')) {
    const value = body.date_of_joining;

    if (
      typeof value !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
      return { error: 'Invalid date. Use YYYY-MM-DD' };
    }

    const date = new Date(value);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      return { error: 'Invalid date of joining' };
    }

    data.date_of_joining = date;
  }

  return { data };
};

// GET all employees belonging to authenticated user
const getEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find({
      user: req.user._id
    }).sort({ created_at: -1 });

    return res.status(200).json({
      message: 'Employees retrieved successfully',
      employees
    });
  } catch (error) {
    next(error);
  }
};

// GET search employees by department or position
const searchEmployees = async (req, res, next) => {
  try {
    const { department, position } = req.query;

    const allowedQueries = ['department', 'position'];

    if (
      Object.keys(req.query).some(
        key => !allowedQueries.includes(key)
      )
    ) {
      return res.status(400).json({
        message: 'Invalid search parameters'
      });
    }

    if (department === undefined && position === undefined) {
      return res.status(400).json({
        message: 'Provide department or position'
      });
    }

    const filter = {
      user: req.user._id
    };

    for (const [field, value] of Object.entries({
      department,
      position
    })) {
      if (value !== undefined) {
        if (
          typeof value !== 'string' ||
          !value.trim() ||
          value.trim().length > 100
        ) {
          return res.status(400).json({
            message: `Invalid ${field} search value`
          });
        }

        filter[field] = {
          $regex: escapeRegex(value.trim()),
          $options: 'i'
        };
      }
    }

    const employees = await Employee.find(filter)
      .sort({ created_at: -1 });

    return res.status(200).json({
      message: 'Search completed successfully',
      employees
    });
  } catch (error) {
    next(error);
  }
};

// POST create employee
const createEmployee = async (req, res, next) => {
  let uploadedImage = null;
  let saved = false;

  try {

    const { data, error } = validateEmployee(req.body);

    if (error) {
      return res.status(400).json({ message: error });
    }

    if (req.file) {
      uploadedImage = await uploadImage(req.file);

      data.profile_picture = uploadedImage.secure_url;
      data.profile_picture_id = uploadedImage.public_id;
    }

    const employee = await Employee.create({
      ...data,
      user: req.user._id
    });

    saved = true;

    return res.status(201).json({
      message: 'Employee created successfully',
      employee: sanitizeEmployee(employee)
    });

  } catch (error) {
    if (uploadedImage && !saved) {
      await deleteImage(uploadedImage.public_id);
    }

    next(error);
  }
};

// GET employee by ID
const getEmployeeById = async (req, res, next) => {
  try {
    const { eid } = req.params;

    if (!mongoose.isObjectIdOrHexString(eid)) {
      return res.status(400).json({
        message: 'Invalid employee ID'
      });
    }

    const employee = await Employee.findOne({
      _id: eid,
      user: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    return res.status(200).json({
      message: 'Employee retrieved successfully',
      employee
    });
  } catch (error) {
    next(error);
  }
};

// PUT update employee
const updateEmployee = async (req, res, next) => {
  let uploadedImage = null;
  let saved = false;

  try {
    const { eid } = req.params;

    if (!mongoose.isObjectIdOrHexString(eid)) {
      return res.status(400).json({
        message: 'Invalid employee ID'
      });
    }

    const { data, error } = validateEmployee(req.body, true);

    if (error) {
      return res.status(400).json({ message: error });
    }

    const existingEmployee = await Employee.findOne({
      _id: eid,
      user: req.user._id
    }).select('+profile_picture_id');

    if (!existingEmployee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    const oldImageId = existingEmployee.profile_picture_id;

    if (req.file) {
      uploadedImage = await uploadImage(req.file);

      data.profile_picture = uploadedImage.secure_url;
      data.profile_picture_id = uploadedImage.public_id;
    }

    const employee = await Employee.findOneAndUpdate(
      {
        _id: eid,
        user: req.user._id
      },
      { $set: data },
      {
        new: true,
        runValidators: true
      }
    );

    if (!employee) {
      if (uploadedImage) {
        await deleteImage(uploadedImage.public_id);
      }

      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    saved = true;

    if (uploadedImage && oldImageId) {
      await deleteImage(oldImageId);
    }

    return res.status(200).json({
      message: 'Employee updated successfully',
      employee: sanitizeEmployee(employee)
    });

  } catch (error) {
    if (uploadedImage && !saved) {
      await deleteImage(uploadedImage.public_id);
    }

    next(error);
  }
};

// DELETE employee using ?eid=
const deleteEmployee = async (req, res, next) => {
  try {
    const { eid } = req.query;

    if (
      typeof eid !== 'string' ||
      !mongoose.isObjectIdOrHexString(eid)
    ) {
      return res.status(400).json({
        message: 'Invalid employee ID'
      });
    }

    const employee = await Employee.findOneAndDelete({
      _id: eid,
      user: req.user._id
    }).select('+profile_picture_id');

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    if (employee.profile_picture_id) {
      await deleteImage(employee.profile_picture_id);
    }

    return res.status(204).send();

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployees,
  searchEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee
};
