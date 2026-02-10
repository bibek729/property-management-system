import express from 'express';
import { authController } from './controllers/auth';
import { validateRequest } from './middlewares/validation';
import { hasRole, isAuthenticated, isSelfOrAdmin } from './middlewares/auth';
import { userLoginSchema } from './validation/schemas';
import { asyncHandler } from './middlewares/asyncHandler';
import { tenantsController } from './controllers/tenants';
import { ownersController } from './controllers/owners';
import { employeesController } from './controllers/employees';
import { propertiesController } from './controllers/properties';
import { rentalAgreementsController } from './controllers/rentalAgreements';
import { paymentsController } from './controllers/payments';
import { maintenanceRequestsController } from './controllers/maintenanceRequests';
import { success } from './utils/response';

const router = express.Router();

router.get('/health', (_req: express.Request, res: express.Response) => {
  res.status(200).json(success({ message: 'API is running' }));
});

router.post('/auth/register', authController.register);
router.post('/auth/register/tenant', authController.registerTenant);
router.post('/auth/register/owner', authController.registerOwner);
router.post('/auth/register/employee', authController.registerEmployee);

router.post(
  '/auth/login',
  asyncHandler(validateRequest(userLoginSchema)),
  authController.login,
);

router.get('/auth/me', isAuthenticated, authController.getCurrentUser);
router.put('/auth/me', isAuthenticated, authController.updateCurrentUser);
router.post('/auth/logout', isAuthenticated, authController.logout);

/* Tenants */
router.get(
  '/tenants',
  isAuthenticated,
  hasRole(['admin']),
  tenantsController.list,
);
router.get(
  '/tenants/:id',
  isAuthenticated,
  hasRole(['admin', 'tenant']),
  isSelfOrAdmin('tenant'),
  tenantsController.get,
);
router.post(
  '/tenants',
  isAuthenticated,
  hasRole(['admin', 'tenant']),
  tenantsController.create,
);
router.put(
  '/tenants/:id',
  isAuthenticated,
  hasRole(['admin', 'tenant']),
  isSelfOrAdmin('tenant'),
  tenantsController.update,
);
router.delete(
  '/tenants/:id',
  isAuthenticated,
  hasRole(['admin']),
  tenantsController.remove,
);
router.get(
  '/tenants/:id/summary',
  isAuthenticated,
  hasRole(['admin', 'tenant']),
  isSelfOrAdmin('tenant'),
  tenantsController.summary,
);

/* Owners */
router.get(
  '/owners',
  isAuthenticated,
  hasRole(['admin']),
  ownersController.list,
);
router.get(
  '/owners/:id',
  isAuthenticated,
  hasRole(['admin', 'owner']),
  isSelfOrAdmin('owner'),
  ownersController.get,
);
router.post(
  '/owners',
  isAuthenticated,
  hasRole(['admin']),
  ownersController.create,
);
router.put(
  '/owners/:id',
  isAuthenticated,
  hasRole(['admin', 'owner']),
  isSelfOrAdmin('owner'),
  ownersController.update,
);
router.delete(
  '/owners/:id',
  isAuthenticated,
  hasRole(['admin']),
  ownersController.remove,
);
router.get(
  '/owners/:id/summary',
  isAuthenticated,
  hasRole(['admin', 'owner']),
  isSelfOrAdmin('owner'),
  ownersController.summary,
);

/* Employees */
router.get(
  '/employees',
  isAuthenticated,
  hasRole(['admin']),
  employeesController.list,
);
router.get(
  '/employees/:id',
  isAuthenticated,
  hasRole(['admin']),
  employeesController.get,
);
router.post(
  '/employees',
  isAuthenticated,
  hasRole(['admin']),
  employeesController.create,
);
router.put(
  '/employees/:id',
  isAuthenticated,
  hasRole(['admin']),
  employeesController.update,
);
router.delete(
  '/employees/:id',
  isAuthenticated,
  hasRole(['admin']),
  employeesController.remove,
);

/* Properties */
router.get('/properties', propertiesController.list);
router.get('/properties/:id', propertiesController.get);
router.post(
  '/properties',
  isAuthenticated,
  hasRole(['admin']),
  propertiesController.create,
);
router.put(
  '/properties/:id',
  isAuthenticated,
  hasRole(['admin']),
  propertiesController.update,
);
router.delete(
  '/properties/:id',
  isAuthenticated,
  hasRole(['admin']),
  propertiesController.remove,
);

/* Rental Agreements */
router.get('/rental-agreements', rentalAgreementsController.list);
router.get('/rental-agreements/:id', rentalAgreementsController.get);
router.post(
  '/rental-agreements',
  isAuthenticated,
  hasRole(['admin']),
  rentalAgreementsController.create,
);
router.put(
  '/rental-agreements/:id',
  isAuthenticated,
  hasRole(['admin']),
  rentalAgreementsController.update,
);
router.delete(
  '/rental-agreements/:id',
  isAuthenticated,
  hasRole(['admin']),
  rentalAgreementsController.remove,
);

/* Payments */
router.get('/payments', paymentsController.list);
router.get('/payments/:id', paymentsController.get);
router.post(
  '/payments',
  isAuthenticated,
  hasRole(['admin']),
  paymentsController.create,
);
router.put(
  '/payments/:id',
  isAuthenticated,
  hasRole(['admin']),
  paymentsController.update,
);
router.delete(
  '/payments/:id',
  isAuthenticated,
  hasRole(['admin']),
  paymentsController.remove,
);

/* Maintenance Requests */
router.get('/maintenance-requests', maintenanceRequestsController.list);
router.get('/maintenance-requests/:id', maintenanceRequestsController.get);
router.post(
  '/maintenance-requests',
  isAuthenticated,
  hasRole(['admin']),
  maintenanceRequestsController.create,
);
router.put(
  '/maintenance-requests/:id',
  isAuthenticated,
  hasRole(['admin']),
  maintenanceRequestsController.update,
);
router.delete(
  '/maintenance-requests/:id',
  isAuthenticated,
  hasRole(['admin']),
  maintenanceRequestsController.remove,
);

export { router };
