'use strict';
/* Teste da ponte com um Baileys FALSO contra o servidor real (uso: node teste_ponte.js URL CHAVE).
 * Nao prova nada sobre o WhatsApp de verdade: so a logica da ponte (filtros, envio, pausa, pareamento). */
const os = require('os'), fs = require('fs'), path = require('path'), { EventEmitter } = require('events');
const { iniciar } = require('./ponte.js');
const [url, chave] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const falhas = [];
const ok = (c, msg) => { if (!c) falhas.push(msg); console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg); };

(async () => {
  const enviados = [];
  const ev = new EventEmitter();
  ev.on = ev.on.bind(ev);
  let n = 0;
  const sock = {
    ev, user: { id: '5511988887777:12@s.whatsapp.net' },
    sendMessage: async (jid, c) => { const id = 'OUT' + (++n); enviados.push({ jid, texto: c.text, id }); return { key: { id } }; },
    sendPresenceUpdate: async () => {}, readMessages: async () => {},
    requestPairingCode: async (num) => { sock.num = num; return 'ABCD1234'; },
  };
  const baileys = {
    make: () => sock,
    useMultiFileAuthState: async () => ({ state: { creds: { registered: false } }, saveCreds: async () => {} }),
    DisconnectReason: { loggedOut: 401 },
  };
  const p = await iniciar({ baileys, fetch: globalThis.fetch, chave, url, authDir: fs.mkdtempSync(path.join(os.tmpdir(), 'wa-')), fatorAtraso: 0, intervalo: 150, log: () => {} });
  const A = '5511999990000@s.whatsapp.net';
  const msg = (jid, texto, extra) => ({ type: 'notify', messages: [Object.assign({ key: { remoteJid: jid, id: 'IN' + Math.random(), fromMe: false }, pushName: 'Ana', message: { conversation: texto } }, extra)] });

  for (let i = 0; i < 30 && !sock.num; i++) await sleep(100);   // 1o: pareamento (como na vida real), 2o: conexao abre
  ok(sock.num === '5511999990000', 'comando de pareamento (enfileirado no servidor) chegou ao sock.requestPairingCode');
  ok(p.estado().estado === 'pareando' && p.estado().codigo === 'ABCD-1234', 'codigo de pareamento publicado no formato ABCD-1234');
  sock.ev.emit('connection.update', { connection: 'open' });
  await sleep(300);
  ok(p.estado().estado === 'conectado' && p.estado().numero === '5511988887777', 'estado conectado e numero publicados');

  sock.ev.emit('messages.upsert', msg('5511777770000@s.whatsapp.net', 'contato novo, modo off'));
  await sleep(500);
  ok(enviados.length === 0, 'contato novo (modo off) nao recebe resposta');

  sock.ev.emit('messages.upsert', msg(A, 'e ai, tudo bem?'));
  await sleep(1200);
  ok(enviados.length === 1 && /Opa/.test(enviados[0].texto), 'modo auto: respondeu pelo sock.sendMessage');

  const antes = enviados.length;
  sock.ev.emit('messages.upsert', msg('120363000@g.us', 'mensagem de grupo'));
  sock.ev.emit('messages.upsert', msg('status@broadcast', 'status'));
  sock.ev.emit('messages.upsert', { type: 'notify', messages: [{ key: { remoteJid: A, id: 'IMG1', fromMe: false }, message: { imageMessage: {} } }] });
  sock.ev.emit('messages.upsert', { type: 'append', messages: [{ key: { remoteJid: A, id: 'OLD', fromMe: false }, message: { conversation: 'historico' } }] });
  await sleep(600);
  ok(enviados.length === antes, 'grupo, status, midia e historico antigo sao ignorados');

  // eco da propria mensagem do Jarvis NAO pausa; digitar no celular PAUSA
  sock.ev.emit('messages.upsert', { type: 'notify', messages: [{ key: { remoteJid: A, id: enviados[0].id, fromMe: true }, message: { conversation: enviados[0].texto } }] });
  await sleep(300);
  sock.ev.emit('messages.upsert', msg(A, 'outra msg'));
  await sleep(1000);
  ok(enviados.length === antes + 1, 'eco do proprio envio nao pausa a conversa');
  sock.ev.emit('messages.upsert', { type: 'notify', messages: [{ key: { remoteJid: A, id: 'EU1', fromMe: true }, message: { conversation: 'deixa comigo' } }] });
  await sleep(300);
  sock.ev.emit('messages.upsert', msg(A, 'mais uma'));
  await sleep(800);
  ok(enviados.length === antes + 1, 'dono digitando no celular pausa o Jarvis nessa conversa');

  p.encerrar();
  console.log(falhas.length ? 'FALHOU ' + falhas.length : 'TUDO OK');
  process.exit(falhas.length ? 1 : 0);
})().catch((e) => { console.error('erro no teste', e); process.exit(2); });
