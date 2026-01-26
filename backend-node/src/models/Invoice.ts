import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Job from './Job';

export enum InvoiceStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED'
}

export interface InvoiceAttributes {
  id: number;
  jobId: number;
  amount: number;
  status: InvoiceStatus;
  dueDate: Date;
  issuedAt: Date;
  paidAt?: Date;
  validated: boolean;
  validationNotes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InvoiceCreationAttributes extends Optional<InvoiceAttributes, 'id' | 'validated' | 'validationNotes' | 'paidAt' | 'createdAt' | 'updatedAt'> {}

class Invoice extends Model<InvoiceAttributes, InvoiceCreationAttributes> implements InvoiceAttributes {
  public id!: number;
  public jobId!: number;
  public amount!: number;
  public status!: InvoiceStatus;
  public dueDate!: Date;
  public issuedAt!: Date;
  public paidAt?: Date;
  public validated!: boolean;
  public validationNotes?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Invoice.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: Job,
        key: 'id'
      }
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    status: {
      type: DataTypes.ENUM(...Object.values(InvoiceStatus)),
      allowNull: false,
      defaultValue: InvoiceStatus.PENDING
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    issuedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    validated: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    validationNotes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'invoices',
    timestamps: true
  }
);

// Associations will be defined in models/index.ts

export default Invoice;
