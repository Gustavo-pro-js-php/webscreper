const axios = require('axios');
const fs = require('fs');
const path = require('path');

const DOWNLOAD_BASE_URL = 'https://do.corumba.ms.gov.br/portal/edicoes/download/';
const DOWNLOAD_DIR = path.join(__dirname, 'downloads');

// Verifica se a pasta de downloads existe, se não, cria
if (!fs.existsSync(DOWNLOAD_DIR)) {
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

/**
 * Função para baixar uma edição em PDF usando axios com headers de navegador.
 * @param {number} id - O ID numérico da edição.
 * @returns {Promise<boolean>} - True se o download for bem-sucedido, false caso contrário.
 */
async function baixarEdicao(id) {
    const url = `${DOWNLOAD_BASE_URL}${id}`;
    const nomeArquivoDestino = path.join(DOWNLOAD_DIR, `DO_Corumba_ID${id}.pdf`);

    // Se o arquivo já existe, pular o download
    if (fs.existsSync(nomeArquivoDestino)) {
        console.log(`Arquivo já existe, pulando download: ${nomeArquivoDestino}`);
        return true;
    }

    const writer = fs.createWriteStream(nomeArquivoDestino);

    try {
        console.log(`Tentando baixar a edição com ID: ${id} da URL: ${url}`);
        const response = await axios({
            url,
            method: 'GET',
            responseType: 'stream',
            headers: {
                // Simula um navegador real para evitar bloqueios
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'application/pdf',
                'Accept-Encoding': 'gzip, deflate, br',
            }
        });

        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', () => {
                console.log(`Salvo com sucesso: ${nomeArquivoDestino}`);
                resolve(true);
            });
            writer.on('error', (err) => {
                fs.unlink(nomeArquivoDestino, () => {
                    console.error(`Erro ao salvar ${nomeArquivoDestino}:`, err.message);
                    reject(false);
                });
            });
        });

    } catch (err) {
        console.error(`Erro ao baixar a edição ${id}:`, err.message);
        if (fs.existsSync(nomeArquivoDestino)) {
            fs.unlink(nomeArquivoDestino, () => {});
        }
        return false;
    }
}

/**
 * Função principal para executar o processo.
 */
async function main() {
    // Defina o intervalo de IDs para download
    const ID_INICIAL = 5309; 
    const ID_FINAL = 5320; 

    console.log(`Iniciando o download para o intervalo de IDs: ${ID_INICIAL} a ${ID_FINAL}`);

    for (let id = ID_INICIAL; id <= ID_FINAL; id++) {
        const sucesso = await baixarEdicao(id);
        if (!sucesso) {
            console.log(`Não foi possível baixar o ID ${id}. Pode ser um ID inválido ou o fim das edições.`);
        }
    }
    
    console.log('\nProcesso de download concluído.');
}

// Inicia o programa
main();