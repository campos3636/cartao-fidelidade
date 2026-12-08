const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
test('atualização 1.23 mantém controle fixo e versões coerentes', () => {
  const html = fs.readFileSync(__dirname + '/index.html','utf8');
  assert.match(html, /class="update-panel"/);
  assert.match(html, /\.update-panel\{position:fixed/);
  assert.ok(html.includes("const APP_VERSION='1.23'"));
  assert.equal(JSON.parse(fs.readFileSync(__dirname + '/version.json','utf8')).version, '1.23');
});
test('versão instalada permanece separada do aviso de atualização', () => {
  const html=fs.readFileSync(__dirname + '/index.html','utf8');
  assert.ok(html.includes('id="current-version"'));
  assert.ok(html.includes("$('current-version').textContent='Versão atual: '+APP_VERSION"));
  assert.ok(html.includes("$('update-app').textContent='↻ Atualizar para '+data.version"));
});
test('detector reconhece apenas versões mais novas', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  const vm = require('node:vm');
  const code = html.match(/function isNewerVersion\(current,latest\)\{[^\n]+\}/)?.[0];
  assert.ok(code);
  const newer = vm.runInNewContext(`(${code})`);
  assert.equal(newer('1.20', '1.21'), true);
  assert.equal(newer('1.20', '1.20'), false);
  assert.equal(newer('1.20', '1.9'), false);
  assert.equal(newer('1.20', 'inválida'), false);
  assert.ok(html.includes('setInterval(checkForUpdates,60000)'));
  assert.ok(html.includes('visibilitychange'));
  assert.equal(JSON.parse(fs.readFileSync(__dirname + '/version.json','utf8')).version, '1.23');
});
test('atualização manual preserva endereço e adiciona marcador de versão', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  const vm = require('node:vm');
  const code = html.match(/function updatedPageUrl\(href,version\)\{[^\n]+\}/)?.[0];
  assert.ok(code);
  const fn = vm.runInNewContext(`(${code})`, {URL});
  const url = new URL(fn('https://example.com/cartao/?outro=sim#inicio',123));
  assert.equal(url.searchParams.get('_atualizar'), '123');
  assert.equal(url.searchParams.get('outro'), 'sim');
  assert.equal(url.hash, '#inicio');
  assert.ok(html.includes('id="update-app"'));
});
test('e-mail do cliente é opcional no formulário e banco', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('E-mail (opcional)'));
  assert.ok(!html.includes('if(!name||!phone||!email)'));
  assert.ok(html.includes("email:email||null"));
  const sql = fs.readFileSync(__dirname + '/email-opcional.sql', 'utf8');
  assert.match(sql, /alter column email drop not null/i);
});
test('instalação do site inclui ícone e configuração para iPhone', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('apple-touch-icon'));
  assert.ok(html.includes('apple-mobile-web-app-capable'));
  assert.ok(html.includes('manifest.webmanifest'));
  const manifest = JSON.parse(fs.readFileSync(__dirname + '/manifest.webmanifest','utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(fs.existsSync(__dirname + '/icon-180.png'));
  assert.ok(fs.existsSync(__dirname + '/icon-512.png'));
});
test('aviso de teste não aparece e mensagens posteriores ficam visíveis', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(!html.includes('Versão de teste: use dados fictícios'));
  assert.match(html, /id="message" role="status" hidden/);
  assert.ok(html.includes("$('message').hidden=false"));
});
test('erro genérico de banco explica possível usuário em uso sem garantir causa', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  const vm = require('node:vm');
  const code = html.match(/function signupErrorMessage\(error\)\{[^\n]+\}/)?.[0];
  assert.ok(code);
  const fn = vm.runInNewContext(`(${code})`);
  assert.match(fn({message:'Database error saving new user'}), /usuário pode já estar em uso/);
  assert.match(fn({message:'Database error saving new user'}), /outra falha/);
  assert.match(fn({message:'Email rate limit exceeded'}), /Email rate limit exceeded/);
});
test('aviso de cadastro aparece em diálogo visível', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('id="signup-result-dialog"'));
  assert.ok(html.includes("$('signup-result-dialog').showModal()"));
});
test('cadastro informa possível conta existente e oferece abrir Gmail', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('identities.length===0'));
  assert.ok(html.includes('id="open-inbox"'));
  assert.ok(html.includes('pode já estar cadastrado'));
});
test('botão WhatsApp tem estilo verde e aparece antes de excluir', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('whatsapp-button'));
  assert.ok(html.includes("insertBefore(link, actions.querySelector('.delete'))"));
});
test('contato usa WhatsApp com número brasileiro e mensagem', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  const vm = require('node:vm');
  const code = html.match(/function whatsappNumber\(phone\)\{[^\n]+\}/)?.[0];
  assert.ok(code, 'função para normalizar telefone');
  const fn = vm.runInNewContext(`(${code})`);
  assert.equal(fn('(11) 99999-1234'), '5511999991234');
  assert.equal(fn('+55 11 99999-1234'), '5511999991234');
  assert.equal(fn('123'), null);
  assert.ok(html.includes('https://wa.me/'));
});
test('mensagem editável abre rascunho independentemente das sessões', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('id="email-template-form"'));
  assert.ok(html.includes('db.auth.updateUser'));
  assert.ok(html.includes('https://wa.me/'));
  assert.ok(!html.includes('c.count!==9'));
});
test('resumo soma os brindes entregues', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('Brindes dados'));
  assert.match(html, /clients\.reduce\(\(sum,c\)=>sum\+\(c\.brindes_entregues\s*\?\?\s*0\),0\)/);
});
test('tema usa paleta roxa', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('/* paleta roxa */'));
});
test('interface acompanha brindes por cliente e carrega páginas de cadastros', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('brindes_entregues'));
  assert.ok(html.includes('.range('));
  assert.ok(!html.includes('Sessões em andamento'));
  assert.ok(html.includes('Seja bem vindo'));
});
test('migração incrementa brindes ao resgatar', () => {
  assert.ok(fs.existsSync(__dirname + '/brindes.sql'));
  const sql = fs.readFileSync(__dirname + '/brindes.sql', 'utf8');
  assert.match(sql, /brindes_entregues\s*\+\s*1/i);
});
test('página inclui ícone Tnat e padrão decorativo', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.match(html, /rel="icon"/);
  assert.match(html, /tattoo-pattern/);
});
test('identidade visual apresenta o nome e remove o rodapé antigo', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('natbarrostattoo'));
  assert.ok(html.includes('seu cartão fidelidade'));
  assert.ok(html.includes('class="logo-mark"'));
  assert.ok(!html.includes('Feito para cuidar de quem escolhe você'));
});
test('nomes únicos são protegidos no banco e podem ser editados', () => {
  const sqlPath = __dirname + '/usuarios.sql';
  assert.ok(fs.existsSync(sqlPath), 'migração de usuários deve existir');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  assert.match(sql, /unique index.*lower\(username\)/i);
  assert.match(sql, /auth\.uid\(\)/i);
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('id="username-form"'));
});
test('cadastro e entrada possuem formulários separados e nome de usuário', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.ok(html.includes('id="signup-form"'));
  assert.ok(html.includes('id="signup-name"'));
  assert.ok(html.includes('username:'));
});
test('a página usa autenticação e dados online em vez de armazenamento local', () => {
  const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
  assert.match(html, /signInWithPassword/);
  assert.match(html, /signUp/);
  assert.doesNotMatch(html, /localStorage/);
  assert.match(html, /bytaedszjtgyryekvzkj\.supabase\.co/);
});
test('o banco protege dados por usuário e limita sessões', () => {
  const sql = fs.readFileSync(__dirname + '/supabase.sql', 'utf8');
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /auth\.uid\(\)\s*=\s*user_id/i);
  assert.match(sql, /count between 0 and 10/i);
  assert.match(sql, /update public\.clients/i);
});
