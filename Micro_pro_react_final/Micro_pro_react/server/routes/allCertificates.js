import express from 'express';
import { getAllCertificates, updateCertificate, getStudentRankings } from '../controllers/certificateController.js';

const router = express.Router();

// GET /api/certificates
router.get('/', getAllCertificates);
router.get('/rankings', getStudentRankings);
router.put('/:id', updateCertificate);

export default router;
