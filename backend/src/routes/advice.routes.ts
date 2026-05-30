import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import * as advice from '../controllers/advice.controller';

const router = Router();
router.use(authenticate);

// Students / Admin view advice
router.get('/student', authorize('student', 'admin'), advice.getStudentAdvice);

// Rate advice
router.post('/:id/rate', authorize('student', 'admin'), advice.rateAdvice);

// Counselors manage advice
router.post('/', authorize('counselor', 'admin'), advice.createAdvice);
router.get('/mine', authorize('counselor', 'admin'), advice.getMyCounselorAdvice);
router.put('/:id', authorize('counselor', 'admin'), advice.updateAdvice);
router.delete('/:id', authorize('counselor', 'admin', 'student'), advice.deleteAdvice);

// Student list for counselor/admin
router.get('/students', authorize('counselor', 'admin'), advice.getStudentsList);

export default router;
