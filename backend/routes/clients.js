const express = require('express');
const router = express.Router();
const { createClient, getClients, getClientById, updateClient, deleteClient, importClients } = require('../controllers/clientController');
// const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/', createClient);
router.post('/import', importClients);
router.get('/', getClients);
router.get('/:id', getClientById);
router.put('/:id', updateClient);
router.delete('/:id', deleteClient);

module.exports = router;
