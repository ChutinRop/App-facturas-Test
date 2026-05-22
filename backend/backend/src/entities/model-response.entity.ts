import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ name: 'model_responses' })
export class ModelResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  invoiceId: string | null;

  @Column({ type: 'uuid', nullable: true })
  processingRunId: string | null;

  @Column({ type: 'varchar', length: 64 })
  model: string;

  @Column({ type: 'text' })
  prompt: string;

  @Column({ type: 'text' })
  rawResponse: string;

  @Column({ type: 'jsonb', nullable: true })
  parsedJson: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt: Date;
}
