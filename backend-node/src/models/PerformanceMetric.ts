import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Contractor from './Contractor';
import Job from './Job';

export interface PerformanceMetricAttributes {
  id: number;
  contractorId: number;
  jobId: number;
  completionTime: number; // in hours
  onTimeCompletion: boolean;
  qualityScore: number; // 0-5
  customerSatisfaction?: number; // 0-5
  createdAt?: Date;
  updatedAt?: Date;
}

interface PerformanceMetricCreationAttributes extends Optional<PerformanceMetricAttributes, 'id' | 'customerSatisfaction' | 'createdAt' | 'updatedAt'> {}

class PerformanceMetric extends Model<PerformanceMetricAttributes, PerformanceMetricCreationAttributes> implements PerformanceMetricAttributes {
  public id!: number;
  public contractorId!: number;
  public jobId!: number;
  public completionTime!: number;
  public onTimeCompletion!: boolean;
  public qualityScore!: number;
  public customerSatisfaction?: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

PerformanceMetric.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    contractorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Contractor,
        key: 'id'
      }
    },
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Job,
        key: 'id'
      }
    },
    completionTime: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    onTimeCompletion: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    qualityScore: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 5
      }
    },
    customerSatisfaction: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      validate: {
        min: 0,
        max: 5
      }
    }
  },
  {
    sequelize,
    tableName: 'performance_metrics',
    timestamps: true
  }
);

// Associations will be defined in models/index.ts

export default PerformanceMetric;
