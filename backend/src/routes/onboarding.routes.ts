import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import * as onboardingController from '../controllers/onboarding.controller';

const router = Router();

router.use(authenticate);
router.get('/assessments', onboardingController.getOnboardingAssessments);
router.get('/status', authorize('student'), onboardingController.getOnboardingStatus);
router.post('/complete', authorize('student'), onboardingController.completeOnboarding);

export default router;
