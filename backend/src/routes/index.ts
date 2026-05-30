import { Router } from 'express';
import authRoutes from './auth.routes';
import studentRoutes from './student.routes';
import assessmentRoutes from './assessment.routes';
import careerRoutes from './career.routes';
import onboardingRoutes from './onboarding.routes';
import adviceRoutes from './advice.routes';
import workflowRoutes from './workflow.routes';
import adminRoutes from './admin.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/careers', careerRoutes);
router.use('/onboarding', onboardingRoutes);
router.use('/advice', adviceRoutes);
router.use('/workflow', workflowRoutes);
router.use('/admin', adminRoutes);

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'TalentTracker API running', timestamp: new Date().toISOString() });
});

export default router;
