import { Router } from 'express';
import addressController from '../controllers/address.controller';
import { protect } from '@modules/auth/middlewares/auth.middleware';
import { validate } from '@shared/middlewares/validate';
import { createAddressSchema, updateAddressSchema } from '../validators/address.validator';

const router = Router({ mergeParams: true });

router.use(protect);

router.post('/', validate(createAddressSchema), addressController.createAddress.bind(addressController));
router.get('/', addressController.getAddresses.bind(addressController));
router.get('/:id', addressController.getAddress.bind(addressController));
router.put('/:id', validate(updateAddressSchema), addressController.updateAddress.bind(addressController));
router.delete('/:id', addressController.deleteAddress.bind(addressController));
router.post('/:id/set-default', addressController.setAsDefault.bind(addressController));

export default router;
