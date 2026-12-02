import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { TrailModel } from '../models/Trail.js';

/**
 * Migration idempotente para inicializar `moduleJustifications` em trilhas legadas.
 */
async function migrateTrailJustifications(): Promise<void> {
  await connectDatabase();
  try {
    const result = await TrailModel.updateMany(
      { moduleJustifications: { $exists: false } },
      { $set: { moduleJustifications: [] } },
    ).exec();
    console.info(`Trilhas migradas (moduleJustifications inicializado): ${result.modifiedCount}`);
  } finally {
    await disconnectDatabase();
  }
}

migrateTrailJustifications().catch((err) => {
  console.error('Erro ao migrar justificativas das trilhas:', err);
  process.exit(1);
});
