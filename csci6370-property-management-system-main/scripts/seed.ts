import { db } from '../src/db';
import {
  users,
  tenants,
  owners,
  employees,
  properties,
  rentalAgreements,
  payments,
  maintenanceRequests,
} from '../src/db/schema/tables';
import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';

const NUM_USERS = 50;
const NUM_PROPERTIES = 15;
const NUM_AGREEMENTS = 30;
const NUM_PAYMENTS = 50;
const NUM_MAINTENANCE = 20;

const DEFAULT_PASSWORD = 'password123';
const saltRounds = 10;

async function seed() {
  console.log('🌱 Starting database seeding...');

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, saltRounds);

  const allRoles = [
    ...Array(30).fill('tenant'),
    ...Array(10).fill('owner'),
    ...Array(10).fill('employee'),
  ];
  const shuffledRoles = faker.helpers.shuffle(allRoles);

  await db.transaction(async (tx) => {
    const userData = Array.from({ length: NUM_USERS }).map((_, i) => {
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      return {
        email: faker.internet.email({ firstName, lastName }),
        firstName,
        middleName: faker.helpers.maybe(() => faker.person.middleName(), {
          probability: 0.3,
        }),
        lastName,
        dateOfBirth: faker.date
          .birthdate({ min: 18, max: 65, mode: 'age' })
          .toISOString(),
        address: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state({ abbreviated: true }),
        zip: faker.location.zipCode(),
        phone: faker.phone.number({ style: 'national' }),
        hash: passwordHash,
        role: shuffledRoles[i],
        createdAt: faker.date.recent(),
      };
    });

    const insertedUsers = await tx.insert(users).values(userData).returning();
    console.log(`✅ Inserted ${insertedUsers.length} users`);

    const tenantUsers = insertedUsers.filter((u) => u.role === 'tenant');
    const ownerUsers = insertedUsers.filter((u) => u.role === 'owner');
    const employeeUsers = insertedUsers.filter((u) => u.role === 'employee');

    const tenantData = tenantUsers.map((u) => ({
      userId: u.id,
      emergencyContact: faker.person.fullName(),
      emergencyPhone: faker.phone.number({ style: 'national' }),
    }));
    const insertedTenants = await tx
      .insert(tenants)
      .values(tenantData)
      .returning();
    console.log(`✅ Inserted ${insertedTenants.length} tenants`);

    const ownerData = ownerUsers.map((u) => ({
      userId: u.id,
      paymentInfo: `Bank: ${faker.company.name()}, IBAN: ${faker.finance.iban({ formatted: true })}`,
    }));
    const insertedOwners = await tx
      .insert(owners)
      .values(ownerData)
      .returning();
    console.log(`✅ Inserted ${insertedOwners.length} owners`);

    const employeeData = employeeUsers.map((u) => ({
      userId: u.id,
      role: faker.helpers.arrayElement([
        'manager',
        'maintenance',
        'accountant',
      ]),
      hireDate: faker.date.past().toISOString(),
    }));
    await tx.insert(employees).values(employeeData);
    console.log(`✅ Inserted ${employeeUsers.length} employees`);

    const propertyData = Array.from({ length: NUM_PROPERTIES }).map(() => ({
      ownerId: faker.helpers.arrayElement(insertedOwners).id,
      name: `${faker.company.name()} ${faker.helpers.arrayElement(['Apartments', 'Properties'])}`,
      type: faker.helpers.arrayElement([
        'apartment',
        'house',
        'condo',
        'townhouse',
      ]),
      address: faker.location.streetAddress(),
      city: faker.location.city(),
      state: faker.location.state({ abbreviated: true }),
      zip: faker.location.zipCode(),
      description: faker.lorem.paragraph(),
    }));
    const insertedProperties = await tx
      .insert(properties)
      .values(propertyData)
      .returning();
    console.log(`✅ Inserted ${insertedProperties.length} properties`);

    const agreementData = Array.from({ length: NUM_AGREEMENTS }).map(() => {
      return {
        tenantId: faker.helpers.arrayElement(insertedTenants).id,
        propertyId: faker.helpers.arrayElement(insertedProperties).id,
        startDate: faker.date.past().toISOString(),
        endDate: faker.date.future().toISOString(),
        monthlyRent: faker.finance.amount({ min: 800, max: 2500, dec: 2 }),
        status: faker.helpers.arrayElement(['active', 'terminated', 'pending']),
      };
    });
    const insertedAgreements = await tx
      .insert(rentalAgreements)
      .values(agreementData)
      .returning();
    console.log(`✅ Inserted ${insertedAgreements.length} rental agreements`);

    const paymentData = Array.from({ length: NUM_PAYMENTS }).map(() => {
      const agreement = faker.helpers.arrayElement(insertedAgreements);
      return {
        rentalId: agreement.id,
        amount: agreement.monthlyRent || '0.00',
        method: faker.helpers.arrayElement([
          'credit_card',
          'bank_transfer',
          'cash',
          'check',
        ]),
        createdAt: faker.date.recent(),
        updatedAt: faker.date.recent(),
        paidAt: faker.date.recent(),
      };
    });
    await tx.insert(payments).values(paymentData);
    console.log(`✅ Inserted ${NUM_PAYMENTS} payments`);

    const maintenanceData = Array.from({ length: NUM_MAINTENANCE }).map(() => ({
      propertyId: faker.helpers.arrayElement(insertedProperties).id,
      tenantId: faker.helpers.arrayElement(insertedTenants).id,
      description: faker.lorem.sentence(),
      status: faker.helpers.arrayElement([
        'pending',
        'in_progress',
        'completed',
        'cancelled',
      ]),
      requestDate: faker.date.recent(),
      priority: faker.helpers.arrayElement(['low', 'normal', 'high']),
    }));
    await tx.insert(maintenanceRequests).values(maintenanceData);
    console.log(`✅ Inserted ${NUM_MAINTENANCE} maintenance requests`);
  });

  console.log('🎉 Done! Database seeded successfully.');
}

seed()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Error during seed:');
    console.error(err);
    process.exit(1);
  });
