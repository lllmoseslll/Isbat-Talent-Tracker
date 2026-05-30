import { Router } from 'express';
import * as assessmentController from '../controllers/assessment.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', assessmentController.getAssessments);
router.get('/results/me', authenticate, authorize('student'), assessmentController.getMyResults);
router.get('/:slug', assessmentController.getAssessmentBySlug);
router.post('/:slug/start', authenticate, authorize('student'), assessmentController.startAssessment);
router.post('/results/:resultId/submit', authenticate, authorize('student'), assessmentController.submitAssessment);
router.post('/', authenticate, authorize('admin'), assessmentController.createAssessment);

export default router;
