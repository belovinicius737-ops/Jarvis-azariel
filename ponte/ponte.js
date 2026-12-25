'use strict';
/* Ponte WhatsApp <-> servidor local do Jarvis.
 * - Conversa SO com o servidor em 127.0.0.1 (chave em dados/ponte.key). Nao tem IA nem decide nada:
 *   quem decide responder, rascunhar ou ignorar e o servidor (modo por contato, limites, filtro de assuntos sensiveis).
 * - Ignora grupos, status, canais e tudo que nao for texto. Nunca guarda mensagens em disco.
 * - A pasta dados/wpp_auth guarda a sessao do seu WhatsApp: trate como senha. Fica fora dos backups.
 */
const fs = require('fs');
const path = require('path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const IGNORA = /(@g\.us|@broadcast|@newsletter|status@broadcast)$/;

function textoDe(msg) {
  let m = msg && msg.message;
  for (let i = 0; m && i < 3; i++) {
    const w = m.ephemeralMessage || m.viewOnceMessage || m.documentWithCaptionMessage;
    if (!w) break;
    m = w.message;
  }
  if (!m) return null;
  return m.conversation || (m.extendedTextMessage && m.extendedTextMessage.text) || null;
}

async function iniciar(o) {
  const log = o.log || ((...a) => console.log(new Date().toISOString().slice(11, 19), ...a));
  const fator = o.fatorAtraso == null ? 1 : o.fatorAtraso;
  const B = o.baileys;
  const { state, saveCreds } = await B.useMultiFileAuthState(o.authDir);
  const meus = new Set(); // ids das mensagens que ESTA ponte enviou (para nao confundir com o dono digitando)
  let sock = null;
  let parar = false;
  let est = { estado: 'conectando', codigo: '', numero: '' };
  let ultimoEnvio = 0;
  let cadeia = Promise.resolve();

  async function api(c, corpo, metodo) {
    const r = await o.fetch(o.url + c, {
      method: metodo || 'POST',
      headers: { 'content-type': 'application/json', 'x-ponte': o.chave },
      body: metodo === 'GET' ? undefined : JSON.stringify(corpo || {}),
    });
    if (!r.ok) throw new Error('http_' + r.status);
    return r.json();
  }
  const publica = (e, extra) => {
    est = Object.assign({}, est, { estado: e }, extra || {});
    return api('/api/wpp/ponte/estado', est).catch(() => {});
  };

  function enfileira(fn) {
    cadeia = cadeia.then(fn).catch((e) => log('envio falhou:', e.message));
    return cadeia;
  }

  async function enviar(jid, texto, atraso) {
    return enfileira(async () => {
      if (!sock || est.estado !== 'conectado') throw new Error('desconectado');
      const espera = Math.max(0, 3000 - (Date.now() - ultimoEnvio)); // no minimo 3 s entre envios
      await sleep(espera * fator);
      try { await sock.sendPresenceUpdate('composing', jid); } catch (e) { /* opcional */ }
      await sleep(Math.min(9, atraso || 2) * 1000 * fator);
      const r = await sock.sendMessage(jid, { text: String(texto).slice(0, 600) });
      if (r && r.key && r.key.id) { meus.add(r.key.id); if (meus.size > 300) { const antigo = meus.values().next().value; if (antigo !== undefined) meus.delete(antigo); } }
      try { await sock.sendPresenceUpdate('paused', jid); } catch (e) { /* opcional */ }
      ultimoEnvio = Date.now();
    });
  }

  async function tratar(m) {
    const jid = m.key && m.key.remoteJid;
    if (!jid || IGNORA.test(jid) || !m.message) return;
    const texto = textoDe(m);
    if (m.key.fromMe) {
      if (meus.has(m.key.id)) return; // fui eu (o Jarvis) quem mandou
      await api('/api/wpp/ponte/minha', { jid, texto: texto || '' }).catch(() => {});
      return;
    }
    if (!texto) return;
    try {
      const r = await api('/api/wpp/ponte/entrada', { jid, nome: m.pushName || '', texto, id: m.key.id });
      if (r.acao === 'responder' && r.texto) {
        try { await sock.readMessages([m.key]); } catch (e) { /* opcional */ }
        await enviar(jid, r.texto, r.atraso);
      }
    } catch (e) { log('entrada falhou:', e.message); }
  }

  async function conectar() {
    if (parar) return;
    sock = B.make({ auth: state, printQRInTerminal: false, browser: ['Jarvis', 'Chrome', '1.0'], markOnlineOnConnect: false, syncFullHistory: false });
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', async (u) => {
      if (u.connection === 'open') {
        const id = (sock.user && sock.user.id) || '';
        await publica('conectado', { codigo: '', numero: id.split(':')[0].split('@')[0] });
        log('conectado', est.numero);
      } else if (u.connection === 'close') {
        const code = u.lastDisconnect && u.lastDisconnect.error && u.lastDisconnect.error.output && u.lastDisconnect.error.output.statusCode;
        if (code === B.DisconnectReason.loggedOut) {
          try { fs.rmSync(o.authDir, { recursive: true, force: true }); } catch (e) { /* ok */ }
          await publica('desconectado', { numero: '', codigo: '' });
          log('sessao encerrada no celular. Pareie de novo.');
          parar = true;
          if (o.aoSair) o.aoSair();
        } else if (!parar) {
          await publica('reconectando');
          setTimeout(conectar, 3000);
        }
      } else if (u.connection === 'connecting' && !state.creds.registered) {
        await publica('aguardando_numero');
      }
    });
    sock.ev.on('messages.upsert', (u) => {
      if (u.type !== 'notify') return;
      for (const m of u.messages || []) tratar(m).catch((e) => log('erro', e.message));
    });
  }

  async function comando(c) {
    if (c.cmd === 'parear' && sock && !state.creds.registered) {
      try {
        await sleep(1500 * fator);
        const cod = await sock.requestPairingCode(String(c.numero).replace(/\D/g, ''));
        await publica('pareando', { codigo: String(cod).replace(/(.{4})(.+)/, '$1-$2') });
        log('codigo de pareamento gerado (digite no WhatsApp > Aparelhos conectados > Conectar com numero)');
      } catch (e) { await publica('erro', { erro: String(e.message).slice(0, 80) }); }
    } else if (c.cmd === 'sair' && sock) {
      try { await sock.logout(); } catch (e) { /* ja fechado */ }
    }
  }

  async function ciclo() {
    try {
      const s = await api('/api/wpp/ponte/saida', null, 'GET');
      for (const c of s.cmds || []) await comando(c);
      for (const m of s.msgs || []) enviar(m.jid, m.texto, m.atraso).catch((e) => log('aprovado nao enviado:', e.message));
    } catch (e) { /* servidor fora do ar: tenta depois */ }
  }

  await conectar();
  const t1 = setInterval(ciclo, o.intervalo || 2000);
  const t2 = setInterval(() => publica(est.estado), 10000);
  return {
    sock: () => sock,
    estado: () => est,
    encerrar() { parar = true; clearInterval(t1); clearInterval(t2); },
    tratar,
  };
}

async function carregarBaileys() {
  const mod = await import('@whiskeysockets/baileys');
  const d = mod.default;
  const make = mod.makeWASocket || (d && (d.default || d.makeWASocket)) || d;
  return {
    make: (cfg) => {
      let pino;
      try { pino = require('pino')({ level: 'silent' }); } catch (e) { pino = undefined; }
      return make(Object.assign({ logger: pino }, cfg));
    },
    useMultiFileAuthState: mod.useMultiFileAuthState || d.useMultiFileAuthState,
    DisconnectReason: mod.DisconnectReason || d.DisconnectReason,
  };
}

if (require.main === module) {
  (async () => {
    const dados = path.join(__dirname, '..', 'dados');
    const chave = fs.readFileSync(path.join(dados, 'ponte.key'), 'utf8').trim();
    const baileys = await carregarBaileys();
    await iniciar({ baileys, fetch: globalThis.fetch, chave, authDir: path.join(dados, 'wpp_auth'), url: process.env.JARVIS_URL || 'http://127.0.0.1:8765' });
    process.on('SIGTERM', () => process.exit(0));
  })().catch((e) => { console.error('ponte falhou:', e.message); process.exit(1); });
}

module.exports = { iniciar, textoDe };
