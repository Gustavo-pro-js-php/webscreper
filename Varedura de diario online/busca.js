const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

const DOWNLOAD_DIR = path.join(__dirname, 'downloads');

/**
 * Filtra PDFs em uma pasta com base em uma palavra-chave.
 * @param {string} palavraChave - A palavra-chave para buscar.
 */
async function buscarEmPDFs(palavraChave) {
    console.log(`Iniciando a busca por "${palavraChave}" nos arquivos PDF em: ${DOWNLOAD_DIR}\n`);

    const palavraChaveMinuscula = palavraChave.toLowerCase();
    const arquivosEncontrados = [];

    // 1. Lê todos os arquivos na pasta de downloads
    const arquivos = fs.readdirSync(DOWNLOAD_DIR);

    if (arquivos.length === 0) {
        console.log('Nenhum arquivo encontrado na pasta de downloads.');
        return;
    }

    // 2. Filtra apenas os arquivos PDF
    const arquivosPDF = arquivos.filter(arquivo => path.extname(arquivo).toLowerCase() === '.pdf');

    if (arquivosPDF.length === 0) {
        console.log('Nenhum arquivo PDF encontrado na pasta de downloads.');
        return;
    }

    // 3. Processa cada arquivo PDF de forma sequencial
    for (const arquivo of arquivosPDF) {
        const caminhoCompleto = path.join(DOWNLOAD_DIR, arquivo);
        
        try {
            const dataBuffer = fs.readFileSync(caminhoCompleto);
            const data = await pdf(dataBuffer);

            // 4. Extrai o texto e busca a palavra-chave
            const textoPDF = data.text.toLowerCase();

            // Usa 'includes' para uma busca simples e eficiente
            if (textoPDF.includes(palavraChaveMinuscula)) {
                arquivosEncontrados.push(arquivo);
                console.log(`> ENCONTRADO: ${arquivo}`);
            } else {
                console.log(`Arquivo verificado: ${arquivo} (nenhuma correspondência)`);
            }

        } catch (err) {
            console.error(`Erro ao processar o arquivo ${arquivo}:`, err.message);
        }
    }

    // 5. Exibe um resumo dos resultados
    console.log('\n--- Resumo da Busca ---');
    if (arquivosEncontrados.length > 0) {
        console.log(`Palavra-chave "${palavraChave}" encontrada nos seguintes arquivos:`);
        arquivosEncontrados.forEach(arquivo => console.log(`- ${arquivo}`));
    } else {
        console.log(`Nenhuma correspondência encontrada para a palavra-chave "${palavraChave}".`);
    }
}

// A palavra-chave que você quer buscar
const palavraChaveBusca = ""; // Substitua por qualquer termo que você queira buscar

buscarEmPDFs(palavraChaveBusca);