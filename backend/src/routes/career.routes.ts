import { Router } from 'express';
import * as careerController from '../controllers/career.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.get('/', careerController.getCareers);
router.get('/industries', careerController.getCareerIndustries);
router.get('/:slug', careerController.getCareerBySlug);

router.get('/recommendations/me', authenticate, authorize('student'), careerController.getMyRecommendations);
router.get('/recommendations/history', authenticate, authorize('student'), careerController.getRecommendationHistory);
router.post('/recommendations/regenerate', authenticate, authorize('student'), careerController.regenerateRecommendations);

router.post('/', authenticate, authorize('admin'), careerController.createCareer);
router.put('/:slug', authenticate, authorize('admin'), careerController.updateCareer);
router.delete('/:slug', authenticate, authorize('admin'), careerController.deleteCareer);

export default router;
