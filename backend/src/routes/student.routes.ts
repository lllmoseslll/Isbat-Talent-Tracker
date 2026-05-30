import { Router } from 'express';
import * as studentController from '../controllers/student.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/me', authorize('student'), studentController.getMyProfile);
router.put('/me', authorize('student'), studentController.updateMyProfile);
router.post('/me/skills', authorize('student'), studentController.addSkill);
router.put('/me/skills/:skillId', authorize('student'), studentController.updateSkill);
router.delete('/me/skills/:skillId', authorize('student'), studentController.removeSkill);
router.post('/me/certifications', authorize('student'), studentController.addCertification);
router.post('/me/activities', authorize('student'), studentController.addActivity);
router.post('/me/academic-records', authorize('student'), studentController.addAcademicRecord);

router.get('/', authorize('admin', 'counselor'), studentController.getAllStudents);
router.get('/:id', authorize('admin', 'counselor'), studentController.getStudentById);

export default router;
