
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const {
  getEmployees,
  searchEmployees,
  createEmployee,
  getEmployeeById,
  updateEmployee,
  deleteEmployee
} = require('../controllers/employeeController');

// Handle image upload errors
const uploadProfilePicture = (req, res, next) => {
  upload.single('profile_picture')(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message
      });
    }

    next();
  });
};

// All employee routes require JWT
router.use(authMiddleware);

// List and create employees
router.get('/employees', getEmployees);

router.post(
  '/employees',
  uploadProfilePicture,
  createEmployee
);

// Search must be defined before /employees/:eid
router.get('/employees/search', searchEmployees);

// Individual employee operations
router.get('/employees/:eid', getEmployeeById);

router.put(
  '/employees/:eid',
  uploadProfilePicture,
  updateEmployee
);

// Delete using query parameter eid
router.delete('/employees', deleteEmployee);

module.exports = router;
