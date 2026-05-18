import { Router } from 'express';
import vendorController from '../controllers/vendor.controller';
import { protect, restrictTo } from '@modules/auth/middlewares/auth.middleware';
import { validate } from '@shared/middlewares/validate';
import { createVendorSchema, updateVendorSchema, verifyVendorSchema } from '../validators/vendor.validator';

const router = Router({ mergeParams: true });

/**
 * Public routes
 */
router.get('/', vendorController.getVerifiedVendors.bind(vendorController));
router.get('/search', vendorController.searchVendors.bind(vendorController));
router.get('/:id', vendorController.getVendorById.bind(vendorController));

/**
 * Authenticated routes
 */
router.use(protect);

router.post('/register', validate(createVendorSchema), vendorController.registerVendor.bind(vendorController));
router.get('/me', vendorController.getVendorProfile.bind(vendorController));
router.put('/me', validate(updateVendorSchema), vendorController.updateVendor.bind(vendorController));
router.get('/me/statistics', vendorController.getVendorStatistics.bind(vendorController));

/**
 * Admin only routes
 */
router.use(restrictTo('super_admin', 'staff'));

router.get('/pending', vendorController.getPendingVendors.bind(vendorController));
router.post('/:id/verify', validate(verifyVendorSchema), vendorController.verifyVendor.bind(vendorController));
router.post('/:id/reject', vendorController.rejectVendor.bind(vendorController));
router.post('/:id/deactivate', vendorController.deactivateVendor.bind(vendorController));
router.post('/:id/activate', vendorController.activateVendor.bind(vendorController));

export default router;
