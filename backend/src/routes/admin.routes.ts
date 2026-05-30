import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import * as admin from '../controllers/admin.controller';

const router = Router();
router.use(authenticate, authorize('admin'));

router.get('/users',                          admin.getUsers);
router.post('/users',                         admin.createUser);
router.patch('/users/:id',                    admin.updateUser);
router.delete('/users/:id',                   admin.deleteUser);
router.post('/users/:id/reset-password',      admin.resetPassword);
router.post('/users/:id/toggle-status',       admin.toggleStatus);

router.get('/counselors',                         admin.getCounselors);
router.patch('/students/:profileId/counselor',    admin.reassignCounselor);
router.get('/all-students',                       admin.getAllStudents);

export default router;
