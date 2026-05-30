import { Router } from 'express';
import * as workflowController from '../controllers/workflow.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// ── Student routes ────────────────────────────────────────────────────────────
router.post(
  '/recommendations/:recommendationId/selections',
  authenticate,
  authorize('student'),
  workflowController.selectCareers
);

router.get(
  '/recommendations/:recommendationId/selections/me',
  authenticate,
  authorize('student'),
  workflowController.getMySelection
);

router.get(
  '/plans/me',
  authenticate,
  authorize('student'),
  workflowController.getMyCareerPlan
);

// Student rates their counselor
router.post(
  '/reviews/:reviewId/rate',
  authenticate,
  authorize('student'),
  workflowController.rateCounselor
);

// ── Counselor / Admin routes ──────────────────────────────────────────────────
router.get(
  '/selections',
  authenticate,
  authorize('counselor', 'admin'),
  workflowController.getPendingReviews
);

router.get(
  '/selections/:selectionId',
  authenticate,
  authorize('counselor', 'admin'),
  workflowController.getSelectionDetail
);

router.post(
  '/selections/:selectionId/review',
  authenticate,
  authorize('counselor', 'admin'),
  workflowController.submitReview
);

router.put(
  '/reviews/:reviewId',
  authenticate,
  authorize('counselor', 'admin'),
  workflowController.updateReview
);

// ── Admin-only routes ─────────────────────────────────────────────────────────
router.get(
  '/admin/stats',
  authenticate,
  authorize('admin'),
  workflowController.getAdminStats
);

export default router;
