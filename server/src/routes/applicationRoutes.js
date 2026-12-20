import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getApplications,
  getStats,
  patchApplicationStatus,
  postTimelineEntry,
  updateApplication,
} from '../controllers/applicationController.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = Router();

router.get('/stats', getStats);
router.route('/').get(getApplications).post(createApplication);

router
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getApplication)
  .put(updateApplication)
  .delete(deleteApplication);

router.patch('/:id/status', validateObjectId('id'), patchApplicationStatus);
router.post('/:id/timeline', validateObjectId('id'), postTimelineEntry);

export default router;
