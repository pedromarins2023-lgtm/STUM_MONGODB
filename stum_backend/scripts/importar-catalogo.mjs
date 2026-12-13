import mongoose from 'mongoose';

const API_URL = 'https://stum-backend.onrender.com/produtos';
const aplicar = process.argv.includes('--apply');

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI não encontrado. Rode com --env-file=.env');
}

const resposta = await fetch(API_URL);

if (!resposta.ok) {
  throw new Error(`Falha ao buscar o catálogo: HTTP ${resposta.status}`);
}

const produtos = await resposta.json();

if (
  !Array.isArray(produtos) ||
  produtos.length === 0 ||
  produtos.some(
    (produto) =>
      typeof produto.id !== 'string' ||
      !/^[a-f\d]{24}$/i.test(produto.id) ||
      typeof produto.nome !== 'string' ||
      typeof produto.preco !== 'number' ||
      typeof produto.imagem !== 'string',
  )
) {
  throw new Error('A API retornou um catálogo vazio ou inválido.');
}

console.log(`Jogos encontrados na API: ${produtos.length}`);
console.log(
  `Jogos com ID da Steam: ${produtos.filter((produto) => produto.steamAppId).length}`,
);

if (aplicar) {
  const agora = new Date();
  const operacoes = produtos.map((produto) => ({
    updateOne: {
      filter: { nome: produto.nome },
      update: {
        $setOnInsert: {
          _id: new mongoose.Types.ObjectId(produto.id),
          nome: produto.nome,
          preco: produto.preco,
          imagem: produto.imagem,
          imagens: Array.isArray(produto.imagens) ? produto.imagens : [],
          tags: Array.isArray(produto.tags) ? produto.tags : [],
          descricao: produto.descricao ?? '',
          trailerUrl: produto.trailerUrl ?? '',
          ...(typeof produto.steamAppId === 'number'
            ? { steamAppId: produto.steamAppId }
            : {}),
          createdAt: agora,
          updatedAt: agora,
        },
      },
      upsert: true,
    },
  }));

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const resultado = await mongoose.connection
      .collection('products')
      .bulkWrite(operacoes);

    console.log(`Novos jogos inseridos: ${resultado.upsertedCount}`);
    console.log(
      `Jogos que já existiam e foram preservados: ${resultado.matchedCount}`,
    );
  } finally {
    await mongoose.disconnect();
  }
} else {
  console.log('Prévia concluída. Use --apply para inserir jogos ausentes.');
}
