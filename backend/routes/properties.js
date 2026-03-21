const express = require('express');
const router = express.Router();
const { createProperty, getProperties, getPropertyById, updateProperty, deleteProperty, getPropertyMatches } = require('../controllers/propertyController');
// const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/', createProperty);
router.get('/', getProperties);
router.get('/:id/matches', getPropertyMatches);
router.get('/:id', getPropertyById);
router.put('/:id', updateProperty);
router.delete('/:id', deleteProperty);

module.exports = router;
