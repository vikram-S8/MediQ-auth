import { Router } from 'express';
import { getAllPatients, addPrescription, uploadLabReport, getPatientReports } from '../controllers/doctor.controller.js';
import { authenticateUser, checkAccountApproved } from '../middleware/auth.middleware.js';
import { checkRole } from '../middleware/rbac.middleware.js';

const router = Router();

// Secure Doctor routes
router.use(authenticateUser);
router.use(checkAccountApproved);
router.use(checkRole('DOCTOR'));

router.get('/patients', getAllPatients);
router.get('/patients/:patientId/reports', getPatientReports);
router.post('/prescriptions', addPrescription);
router.post('/labs', uploadLabReport);

export default router;
