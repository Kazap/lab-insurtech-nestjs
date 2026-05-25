import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1735689600000 implements MigrationInterface {
  name = 'InitialSchema1735689600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    // policyholders
    await queryRunner.query(`
      CREATE TABLE "policyholders" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "name" varchar NOT NULL,
        "cpf" varchar NOT NULL,
        "email" varchar NOT NULL,
        "phone" varchar,
        "birthdate" date NOT NULL,
        "riskProfile" varchar NOT NULL DEFAULT 'medium',
        "created_at" datetime NOT NULL DEFAULT (datetime('now')),
        "updated_at" datetime NOT NULL DEFAULT (datetime('now'))
      )
    `);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_policyholders_cpf" ON "policyholders" ("cpf")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_policyholders_email" ON "policyholders" ("email")`,
    );

    // policies
    await queryRunner.query(`
      CREATE TABLE "policies" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "policyholder_id" integer NOT NULL,
        "policy_type" varchar NOT NULL,
        "status" varchar NOT NULL DEFAULT 'active',
        "effective_date" date NOT NULL,
        "expiration_date" date NOT NULL,
        "coverage_amount_cents" integer NOT NULL,
        "monthly_premium_cents" integer NOT NULL,
        "created_at" datetime NOT NULL DEFAULT (datetime('now')),
        "updated_at" datetime NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY ("policyholder_id") REFERENCES "policyholders" ("id")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_policies_status" ON "policies" ("status")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_policies_ph_status" ON "policies" ("policyholder_id", "status")`,
    );

    // policy_coverages
    await queryRunner.query(`
      CREATE TABLE "policy_coverages" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "policy_id" integer NOT NULL,
        "coverage_type" varchar NOT NULL,
        "max_coverage_cents" integer NOT NULL,
        "deductible_cents" integer NOT NULL DEFAULT 0,
        "coverage_percentage" integer NOT NULL DEFAULT 100,
        "created_at" datetime NOT NULL DEFAULT (datetime('now')),
        "updated_at" datetime NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY ("policy_id") REFERENCES "policies" ("id")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_pc_coverage_type" ON "policy_coverages" ("coverage_type")`,
    );

    // claims
    await queryRunner.query(`
      CREATE TABLE "claims" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "policy_id" integer NOT NULL,
        "policy_coverage_id" integer NOT NULL,
        "status" varchar NOT NULL DEFAULT 'open',
        "incident_date" date NOT NULL,
        "description" text NOT NULL,
        "requested_amount_cents" integer NOT NULL,
        "payout_amount_cents" integer,
        "created_at" datetime NOT NULL DEFAULT (datetime('now')),
        "updated_at" datetime NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY ("policy_id") REFERENCES "policies" ("id"),
        FOREIGN KEY ("policy_coverage_id") REFERENCES "policy_coverages" ("id")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_claims_status" ON "claims" ("status")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_claims_incident_date" ON "claims" ("incident_date")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_claims_policy_status" ON "claims" ("policy_id", "status")`,
    );

    // premium_payments
    await queryRunner.query(`
      CREATE TABLE "premium_payments" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "policy_id" integer NOT NULL,
        "reference_month" date NOT NULL,
        "due_date" date NOT NULL,
        "amount_cents" integer NOT NULL,
        "status" varchar NOT NULL DEFAULT 'pending',
        "paid_at" datetime,
        "created_at" datetime NOT NULL DEFAULT (datetime('now')),
        "updated_at" datetime NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY ("policy_id") REFERENCES "policies" ("id")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_pp_status" ON "premium_payments" ("status")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_pp_due_date" ON "premium_payments" ("due_date")`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "premium_payments"`);
    await queryRunner.query(`DROP TABLE "claims"`);
    await queryRunner.query(`DROP TABLE "policy_coverages"`);
    await queryRunner.query(`DROP TABLE "policies"`);
    await queryRunner.query(`DROP TABLE "policyholders"`);
  }
}
