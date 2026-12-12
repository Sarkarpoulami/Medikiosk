const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || '127.0.0.1';
const API_URL = process.env.LLM_API_URL || 'https://api.openai.com/v1/chat/completions';
const API_KEY = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
const MODEL = process.env.LLM_MODEL || 'gpt-4o-mini';
const ROOT = __dirname;
const MAX_BODY_SIZE = 32 * 1024;

const SYSTEM_PROMPT = `You are Medikiosk's clinical intake conversation assistant. You support a licensed clinician's intake workflow; you do not diagnose, prescribe, or replace emergency care. The application performs deterministic red-flag checks separately. Respond only as a brief conversational acknowledgement of the patient's latest answer, in the requested language, in no more than two sentences. Do not ask a new question because the application will provide the next clinical question. Never invent patient facts, test results, or medical advice. If the patient describes an emergency, tell them to contact local emergency services immediately.`;

function sendJson(response, statusCode, payload) {
    response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(payload));
}

function readRequestBody(request) {
    return new Promise((resolve, reject) => {
        let body = '';
        request.on('data', chunk => {
            body += chunk;
            if (Buffer.byteLength(body, 'utf8') > MAX_BODY_SIZE) {
                reject(new Error('Request body is too large'));
                request.destroy();
            }
        });
        request.on('end', () => resolve(body));
        request.on('error', reject);
    });
}

function callLlm(messages, language, options = {}) {
    const endpoint = new URL(API_URL);
    const requestBody = JSON.stringify({
        model: MODEL,
        temperature: options.temperature ?? 0.2,
        max_tokens: options.maxTokens || 180,
        messages: [
            { role: 'system', content: options.systemPrompt || `${SYSTEM_PROMPT}\nPreferred language: ${language || 'en'}.` },
            ...messages
        ]
    });

    return new Promise((resolve, reject) => {
        const request = https.request({
            hostname: endpoint.hostname,
            port: endpoint.port || 443,
            path: `${endpoint.pathname}${endpoint.search}`,
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(requestBody)
            }
        }, response => {
            let responseBody = '';
            response.setEncoding('utf8');
            response.on('data', chunk => { responseBody += chunk; });
            response.on('end', () => {
                if (response.statusCode < 200 || response.statusCode >= 300) {
                    reject(new Error(`LLM provider returned status ${response.statusCode}`));
                    return;
                }

                try {
                    const parsed = JSON.parse(responseBody);
                    const reply = parsed.choices?.[0]?.message?.content?.trim();
                    if (!reply) {
                        reject(new Error('LLM provider returned no assistant message'));
                        return;
                    }
                    resolve(reply);
                } catch (error) {
                    reject(new Error('Invalid response from LLM provider'));
                }
            });
        });

        request.setTimeout(15000, () => request.destroy(new Error('LLM request timed out')));
        request.on('error', reject);
        request.write(requestBody);
        request.end();
    });
}

function serveStatic(request, response, pathname) {
    const requestedPath = pathname === '/' ? '/index.html' : pathname;
    const filePath = path.resolve(ROOT, `.${requestedPath}`);

    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        response.writeHead(404);
        response.end('Not found');
        return;
    }

    const contentTypes = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'text/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.json': 'application/json; charset=utf-8',
        '.wasm': 'application/wasm'
    };
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(response);
}

const server = http.createServer(async (request, response) => {
    const requestUrl = new URL(request.url, `http://${request.headers.host}`);

    if (request.method === 'POST' && requestUrl.pathname === '/api/chat') {
        if (!API_KEY) {
            sendJson(response, 503, { error: 'LLM_API_KEY is not configured on the server.' });
            return;
        }

        try {
            const payload = JSON.parse(await readRequestBody(request));
            const messages = Array.isArray(payload.messages)
                ? payload.messages
                    .filter(message => ['user', 'assistant'].includes(message.role) && typeof message.content === 'string')
                    .slice(-12)
                    .map(message => ({ role: message.role, content: message.content.slice(0, 2000) }))
                : [];

            if (!messages.length) {
                sendJson(response, 400, { error: 'At least one conversation message is required.' });
                return;
            }

            const reply = await callLlm(messages, typeof payload.language === 'string' ? payload.language : 'en');
            sendJson(response, 200, { reply });
        } catch (error) {
            console.error('LLM request failed:', error.message);
            sendJson(response, 502, { error: 'The clinical assistant service is temporarily unavailable.' });
        }
        return;
    }

    if (request.method === 'POST' && requestUrl.pathname === '/api/translate') {
        if (!API_KEY) {
            sendJson(response, 503, { error: 'LLM_API_KEY is not configured on the server.' });
            return;
        }

        try {
            const payload = JSON.parse(await readRequestBody(request));
            const languageNames = { hi: 'Hindi', bn: 'Bengali' };
            const language = languageNames[payload.language];
            const texts = Array.isArray(payload.texts)
                ? [...new Set(payload.texts.filter(text => typeof text === 'string').map(text => text.trim()).filter(Boolean))]
                : [];

            if (!language || !texts.length || texts.length > 200 || texts.some(text => text.length > 500)
                || texts.reduce((total, text) => total + text.length, 0) > 24000) {
                sendJson(response, 400, { error: 'Provide Hindi or Bengali and up to 200 short UI strings.' });
                return;
            }

            const prompt = `Translate each string in the JSON array into ${language}. Preserve placeholders such as {name}, numbers, and product names. Return ONLY a JSON array of translated strings in the same order and with the same number of items. Do not translate names of medical products or standard acronyms.\n\n${JSON.stringify(texts)}`;
            const reply = await callLlm([{ role: 'user', content: prompt }], language, {
                systemPrompt: 'You translate static healthcare application interface text accurately and naturally. Return only the requested JSON array. Do not add explanations or medical advice.',
                temperature: 0,
                maxTokens: Math.min(6000, Math.max(300, texts.reduce((total, text) => total + text.length, 0) * 2))
            });

            let translations;
            try {
                translations = JSON.parse(reply.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim());
            } catch {
                sendJson(response, 502, { error: 'Translation provider returned an invalid response.' });
                return;
            }

            if (!Array.isArray(translations) || translations.length !== texts.length
                || translations.some(text => typeof text !== 'string' || !text.trim())) {
                sendJson(response, 502, { error: 'Translation provider returned incomplete translations.' });
                return;
            }

            sendJson(response, 200, { translations });
        } catch (error) {
            console.error('UI translation failed:', error.message);
            sendJson(response, 502, { error: 'The translation service is temporarily unavailable.' });
        }
        return;
    }

    if (request.method === 'POST' && requestUrl.pathname === '/api/analyze-document') {
        if (!API_KEY) {
            sendJson(response, 503, { error: 'LLM_API_KEY is not configured on the server.' });
            return;
        }

        try {
            const payload = JSON.parse(await readRequestBody(request));
            const text = payload.text;

            if (!text) {
                sendJson(response, 400, { error: 'Document text is required.' });
                return;
            }

            const prompt = `You are a medical document extraction AI. I will provide you with OCR text extracted from a patient's medical document (e.g. a prescription or lab report).
            Your job is to extract the following information and output ONLY a valid JSON object matching this structure exactly (with no markdown wrappers, no backticks, just the JSON string):
            {
                "doctor": "Extracted doctor name, or empty string if not found",
                "patient": "Extracted patient name, or empty string if not found",
                "date": "Extracted date in YYYY-MM-DD format if possible, else the verbatim string, or empty string if not found",
                "medications": [
                    {
                        "name": "Medication name",
                        "dosage": "Medication dosage (e.g., 500mg)",
                        "frequency": "How often to take it (e.g., twice a day)"
                    }
                ],
                "instructions": "Any other instructions provided, or empty string",
                "diagnosis": "Any diagnosis mentioned, or empty string",
                "tests": [
                    {
                        "name": "Test name",
                        "value": "Test result value",
                        "unit": "Unit of measurement",
                        "range": "Reference range",
                        "status": "normal or abnormal"
                    }
                ]
            }
            Do not include any other text in your response.

            Here is the OCR text:
            ${text}`;

            const messages = [{ role: 'user', content: prompt }];
            const reply = await callLlm(messages, 'en');
            
            let parsedReply = {};
            try {
                // Try to parse the reply, stripping potential markdown blocks
                const cleanReply = reply.replace(/^```json\n?/, '').replace(/```$/, '').trim();
                parsedReply = JSON.parse(cleanReply);
            } catch (e) {
                console.error("Failed to parse JSON from LLM", reply);
            }

            sendJson(response, 200, parsedReply);
        } catch (error) {
            console.error('Document analysis failed:', error.message);
            sendJson(response, 502, { error: 'Document analysis failed.' });
        }
        return;
    }

    if (request.method === 'GET') {
        serveStatic(request, response, requestUrl.pathname);
        return;
    }

    sendJson(response, 405, { error: 'Method not allowed' });
});

server.listen(PORT, HOST, () => {
    console.log(`Medikiosk running at http://${HOST}:${PORT}`);
    console.log(`LLM integration: ${API_KEY ? `enabled (${MODEL})` : 'disabled; local assessment fallback active'}`);
});
