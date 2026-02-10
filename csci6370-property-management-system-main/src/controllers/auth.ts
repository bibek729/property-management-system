import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db';
import { employees, owners, tenants, users } from '../db/schema/tables';
import { eq } from 'drizzle-orm';
import { asyncHandler } from '../middlewares/asyncHandler';
import { success, error } from '../utils/response';
import { withValidation } from '../utils/withValidation';
import {
  employeeRegisterSchema,
  ownerRegisterSchema,
  tenantRegisterSchema,
  userRegistrationSchema,
  userUpdateSchema,
} from '../validation/schemas';
import {
  employeeWithUserView,
  ownerWithUserView,
  tenantWithUserView,
} from '../db/schema/views';

export const authController = {
  register: withValidation(
    { body: userRegistrationSchema },
    async (req: Request, res: Response) => {
      const { password, ...userData } = req.body;

      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, userData.email));

      if (existingUser.length > 0) {
        res.status(400).json(error('Email already in use', 400));
        return;
      }

      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(password, salt);

      const newUser = await db
        .insert(users)
        .values({
          ...userData,
          hash,
        })
        .returning();

      if (!newUser || newUser.length === 0) {
        res.status(500).json(error('Failed to create user', 500));
        return;
      }

      const { hash: _, ...userWithoutHash } = newUser[0];

      res
        .status(201)
        .json(
          success({ user: userWithoutHash }, 'User registered successfully'),
        );
    },
  ),

  registerTenant: withValidation(
    { body: tenantRegisterSchema },
    async (req, res) => {
      const { password, emergencyContact, emergencyPhone, ...userData } =
        req.body;

      const existing = await db
        .select()
        .from(users)
        .where(eq(users.email, userData.email));
      if (existing.length > 0) {
        res.status(409).json(error('Email already in use', 409));
        return;
      }

      const hash = await bcrypt.hash(password, 10);

      const result = await db.transaction(async (tx) => {
        const [user] = await tx
          .insert(users)
          .values({
            ...userData,
            hash,
            role: 'tenant',
          })
          .returning();

        const [tenant] = await tx
          .insert(tenants)
          .values({
            userId: user.id,
            emergencyContact,
            emergencyPhone,
          })
          .returning();

        const { hash: _, ...userWithoutHash } = user;
        return {
          ...userWithoutHash,
          ...tenant,
        };
      });

      res.status(201).json(success(result, 'Tenant registered successfully'));
    },
  ),

  registerOwner: withValidation(
    { body: ownerRegisterSchema },
    async (req, res) => {
      const { password, paymentInfo, ...userData } = req.body;

      const existing = await db
        .select()
        .from(users)
        .where(eq(users.email, userData.email));
      if (existing.length > 0) {
        res.status(409).json(error('Email already in use', 409));
        return;
      }

      const hash = await bcrypt.hash(password, 10);

      const result = await db.transaction(async (tx) => {
        const [user] = await tx
          .insert(users)
          .values({
            ...userData,
            hash,
            role: 'owner',
          })
          .returning();

        const [owner] = await tx
          .insert(owners)
          .values({
            userId: user.id,
            paymentInfo,
          })
          .returning();

        const { hash: _, ...userWithoutHash } = user;
        return {
          ...userWithoutHash,
          ...owner,
        };
      });

      res.status(201).json(success(result, 'Owner registered successfully'));
    },
  ),

  registerEmployee: withValidation(
    { body: employeeRegisterSchema },
    async (req, res) => {
      const { password, employeeRole, hireDate, ...userData } = req.body;

      const existing = await db
        .select()
        .from(users)
        .where(eq(users.email, userData.email));
      if (existing.length > 0) {
        res.status(409).json(error('Email already in use', 409));
        return;
      }

      const hash = await bcrypt.hash(password, 10);

      const result = await db.transaction(async (tx) => {
        const [user] = await tx
          .insert(users)
          .values({
            ...userData,
            hash,
            role: 'employee',
          })
          .returning();

        const [employee] = await tx
          .insert(employees)
          .values({
            userId: user.id,
            role: employeeRole,
            hireDate: hireDate,
          })
          .returning();

        const { hash: _, ...userWithoutHash } = user;
        return {
          ...userWithoutHash,
          ...employee,
        };
      });

      res.status(201).json(success(result, 'Employee registered successfully'));
    },
  ),

  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const userResults = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (userResults.length === 0) {
      res.status(401).json(error('Incorrect email or password.', 401));
      return;
    }

    const user = userResults[0];
    const isMatch = await bcrypt.compare(password, user.hash);

    if (!isMatch || !user.isActive) {
      res.status(401).json(error('Incorrect email or password.', 401));
      return;
    }

    const payload = { userId: user.id, email: user.email, role: user.role };

    const token = jwt.sign(payload, process.env.JWT_SECRET!, {
      expiresIn: '1h',
    });

    const { hash, ...safeUser } = user;

    res
      .status(200)
      .json(success({ user: safeUser, token }, 'Login successful'));
  }),

  getCurrentUser: asyncHandler(async (req, res) => {
    if (!req.user) {
      res.status(401).json(error('Not authenticated', 401));
      return;
    }

    let roleUser: unknown;

    if (req.user.role === 'employee') {
      const [employee] = await db.select().from(employeeWithUserView);
      roleUser = employee;
    } else if (req.user.role === 'owner') {
      const [owner] = await db.select().from(ownerWithUserView);
      roleUser = owner;
    } else if (req.user.role === 'tenant') {
      const [tenant] = await db.select().from(tenantWithUserView);
      roleUser = tenant;
    }

    if (!roleUser) {
      const { id: userId, ...user } = req.user;
      roleUser = { userId, ...user };
    }

    res.status(200).json(success({ user: roleUser }));
  }),

  /** PUT /auth/me */
  updateCurrentUser: asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
      res.status(401).json(error('Not authenticated', 401));
      return;
    }

    const update = userUpdateSchema.parse(req.body);

    // 🔐 If password is being changed, hash it
    if (update.password) {
      update.password = await bcrypt.hash(update.password, 12);
    }

    const [updated] = await db
      .update(users)
      .set(update)
      .where(eq(users.id, user.id))
      .returning();

    if (!updated) {
      res.status(404).json(error('User not found', 404));
      return;
    }

    const { hash: _, ...safeUser } = updated;
    res.json(success({ user: safeUser }, 'Profile updated'));
  }),

  logout: (_req: Request, res: Response) => {
    res
      .status(200)
      .json(
        success(
          null,
          'Logout successful (client-side token deletion required)',
        ),
      );
  },
};
