const express = require('express');
const router = express.Router();
const { updateProfile, changePassword, getActivity } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.get('/activity', getActivity);

module.exports = router;
