import mongoose from 'mongoose';

const BANCO_ORIGEM = 'stum';
const BANCO_DESTINO = 'stum_mongodb';
const aplicar = process.argv.includes('--apply');

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI não encontrado. Rode com --env-file=.env');
}

await mongoose.connect(process.env.MONGODB_URI);

try {
  const destino = mongoose.connection.db;

  if (!destino || destino.databaseName !== BANCO_DESTINO) {
    throw new Error(
      `MONGODB_URI deve apontar para ${BANCO_DESTINO}; nenhuma migração foi feita.`,
    );
  }

  const origem = mongoose.connection.client.db(BANCO_ORIGEM);
  const colecoes = await origem.listCollections({}, { nameOnly: true }).toArray();

  for (const { name } of colecoes) {
    if (name.startsWith('system.')) {
      continue;
    }

    const documentos = await origem.collection(name).find({}).toArray();
    const totalDestinoAntes = await destino.collection(name).countDocuments();

    console.log(
      `${name}: origem=${documentos.length}, destino antes=${totalDestinoAntes}`,
    );

    if (!aplicar || documentos.length === 0) {
      continue;
    }

    const operacoes = documentos.map((documento) => ({
      replaceOne: {
        filter: { _id: documento._id },
        replacement: documento,
        upsert: true,
      },
    }));

    const resultado = await destino
      .collection(name)
      .bulkWrite(operacoes, { ordered: true });

    console.log(
      `${name}: inseridos=${resultado.upsertedCount}, atualizados=${resultado.modifiedCount}`,
    );
  }

  if (!aplicar) {
    console.log('Prévia concluída. Use --apply para copiar os documentos.');
  }
} finally {
  await mongoose.disconnect();
}
