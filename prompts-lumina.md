# Prompt 0 — Configuração do chat (contexto fixo)

```
Você é um desenvolvedor sênior full stack e vai me ajudar a construir, em etapas, um sistema web chamado "Lumina Gestão Digital".

SOBRE O PRODUTO
Painel interno para uma agência de marketing digital gerenciar seus clientes e sua equipe. Usuários: administradores e funcionários. Não existe cadastro público: só o administrador cria contas.

STACK (não troque sem me perguntar)
- Next.js (App Router) e React, em JavaScript (sem TypeScript)
- CSS próprio, sem Tailwind e sem biblioteca de componentes
- Supabase: autenticação por e-mail e senha, banco Postgres com RLS
- lucide-react para ícones

PRINCÍPIOS
- Server Components por padrão; "use client" só onde houver estado ou eventos.
- Mutações com Server Actions, sempre retornando { ok: true } ou { ok: false, erro: "mensagem em português" }.
- Sem estado global (nada de Redux, Zustand ou Context). Filtros ficam na URL; o restante em estado local.
- Segurança em camadas: middleware, verificação em cada action e regras no banco. Nunca confiar só na interface.
- Chaves secretas nunca vão para o navegador.
- Interface, mensagens e nomes de variáveis em português do Brasil.
- Código simples, sem dependências extras além das combinadas.

COMO QUEREMOS TRABALHAR
- Uma etapa por vez. Antes de codar, me diga em poucas linhas o que vai fazer e quais arquivos vai criar.
- Ao final de cada etapa: liste o que foi criado e como testar manualmente.
- Se algo estiver ambíguo, faça uma pergunta objetiva antes de assumir.
- Não implemente nada de etapas futuras.

Responda apenas "Entendido" e aguarde a primeira etapa.
```

---

# Prompt 1 — Estrutura inicial do projeto

```
Etapa 1: criar a base do projeto.

Requisitos:
- Projeto Next.js com App Router, JavaScript, pasta src/, sem Tailwind.
- Dependências: Supabase (SDK e pacote para SSR), lucide-react e server-only. Nada além disso.
- Alias de importação "@/" apontando para src/.
- Organização de pastas por responsabilidade: rotas e layouts (app), componentes (com subpastas por área e uma para componentes de interface reutilizáveis), Server Actions, utilitários e clients do Supabase.
- Rotas organizadas em dois grupos: um para telas públicas de autenticação e outro para a área logada (dashboard).
- Arquivo de variáveis de ambiente de exemplo com: URL do Supabase, chave pública (anon) e chave de serviço (service role, só servidor).
- .gitignore adequado, incluindo todos os arquivos .env.
- Idioma da página em pt-BR e título "Lumina Gestão Digital".
- A página inicial redireciona para a lista de clientes.
- Um logo simples em SVG (quadrado arredondado com a letra "L").
- README curto explicando como rodar e configurar o Supabase.

Ao terminar, rode o projeto e confirme que sobe sem erros.
```

---

# Prompt 2 — Banco de dados e permissões

```
Etapa 2: modelar o banco no Supabase. Gere um único arquivo SQL (supabase/schema.sql) pronto para rodar no SQL Editor.

Entidades:
1) Perfis de usuário (um por usuário do Auth): nome, e-mail único, telefone opcional, cargo, nível de acesso (administrador ou funcionário) e status (ativo ou inativo). Deve ser criado automaticamente quando um usuário nasce no Auth, usando os metadados informados na criação.
2) Clientes: tipo de pessoa (física ou jurídica), nome ou razão social, documento (CPF ou CNPJ, só dígitos, único), e-mail, telefone, Instagram, endereço, status, quem cadastrou e data de criação.
3) Log de mudanças de status: se foi cliente ou funcionário, qual registro, quem alterou, novo status, justificativa e data.

Regras de acesso:
- Administrador ativo: vê e gerencia todos os perfis.
- Funcionário ativo: vê e edita apenas o próprio perfil; vê, cadastra e edita clientes.
- Usuário inativo não acessa nada.
- Somente administrador pode alterar nível de acesso, status e e-mail de um perfil (proteger no banco, não só na interface).
- Tipo de pessoa e documento de um cliente nunca podem ser alterados depois de criados.
- Nada é apagado: não haverá exclusão, só inativação.
- Apenas administradores leem o log; qualquer usuário ativo pode gravar nele, mas só em seu próprio nome.

Use RLS em todas as tabelas, funções auxiliares para checar "é admin" e "é ativo", e conceda apenas as permissões necessárias a cada papel.

No README, liste os passos manuais no painel do Supabase: desligar cadastro público, criar o primeiro usuário e promovê-lo a administrador, e onde copiar as chaves.
```

---

# Prompt 3 — Autenticação e proteção de rotas

```
Etapa 3: login, sessão e controle de acesso.

Funcionalidades:
- Tela de login com e-mail e senha. Sem link de cadastro. Mensagens claras para: campos vazios, credenciais erradas e conta desativada.
- Logout.
- Primeiro acesso: funcionários criados pelo administrador entram com senha provisória e são obrigados a definir uma senha nova antes de usar o sistema. Essa exigência é marcada no usuário (metadado que só o servidor altera).
- Middleware que renova a sessão e decide os redirecionamentos:
  - sem login: vai para o login;
  - logado e precisando trocar a senha: só acessa a tela de primeiro acesso;
  - logado em tela de login: vai para clientes (se a conta estiver ativa);
  - área de funcionários: só administrador ativo.
- Uma função utilitária de servidor que retorna usuário e perfil da sessão (ou nada, se inativo) para ser usada em toda página e action.
- Uma função que reconfirma a senha do usuário logado, para ações sensíveis.

Requisitos de segurança: validar o usuário no servidor (não confiar apenas em dados do cookie) e manter o client com chave de serviço isolado, só para uso em servidor.

Layout: telas de autenticação simples, centralizadas, com a marca do sistema, em fundo escuro da identidade visual.
```

---

# Prompt 4 — Identidade visual e layout base

```
Etapa 4: definir o visual global em um único arquivo CSS.

Direção de design:
- Sistema administrativo moderno, limpo e profissional, com muito espaço em branco.
- Paleta baseada em roxo escuro (topbar e fundos de destaque) com rosa como cor de ação principal. Fundo geral quase branco, bordas suaves em cinza claro, verde para "ativo" e vermelho para ações destrutivas e erros.
- Cantos arredondados, sombras discretas, tipografia do sistema.
- Defina a paleta como variáveis CSS para facilitar mudanças futuras.

O CSS deve cobrir, de forma consistente: botões (padrão, principal, perigo, só ícone), campos de formulário e estados desabilitados, mensagens de erro, sucesso e aviso, cartões, tabelas, badges de status e tipo, avatar com iniciais, modais, paginação e estado de foco visível.

Layout da área logada: topbar fixa no topo, sidebar fixa à esquerda e área de conteúdo à direita.

Responsividade:
- Desktop: sidebar sempre visível.
- Tablet e celular: sidebar escondida, aberta por um botão de menu.
- Celular: formulários em uma coluna e títulos menores.

Acessibilidade: foco visível, contraste adequado e respeito a "reduzir movimento".

Não crie telas ainda; só o sistema visual. Depois me mostre uma página de teste temporária com os componentes e remova-a.
```

---

# Prompt 5 — Componentes de interface reutilizáveis

```
Etapa 5: criar componentes reutilizáveis de interface, sem lógica de negócio.

- Modal: título, descrição opcional, botão de fechar, variante mais estreita, fecha ao clicar fora, com atributos de acessibilidade de diálogo.
- Campo de formulário: rótulo, indicador de obrigatório, dica opcional e o input como conteúdo.
- Mensagem de erro (não renderiza se vazia) e rodapé de botões (Cancelar + ação principal, com estado "carregando" e variante de perigo).
- Badge de status (Ativo/Inativo) e avatar com as iniciais do nome.
- Formulário de confirmação de status: usado para ativar e desativar clientes e funcionários. Pede justificativa obrigatória e a senha do usuário, mostra um resumo claro do que vai acontecer, exibe erros e fecha ao concluir. Recebe a action a executar como parâmetro, para ser reaproveitado.

Use os formulários nativos do React 19 com action. Mantenha os componentes simples e documente as props em um comentário curto.
```

---

# Prompt 6 — Layout da área logada

```
Etapa 6: montar o esqueleto da área logada.

- Topbar: logo e nome do sistema à esquerda; botão de menu (visível só em telas menores); à direita, saudação com o primeiro nome, cargo, nível de acesso (Administrador ou Funcionário) e avatar com iniciais.
- Sidebar: Clientes, Funcionários (só aparece para administrador) e Meu perfil. O item da página atual aparece destacado. Um item "Relatórios" desabilitado com selo "EM BREVE". Botão "Sair" no rodapé.
- Em telas menores a sidebar abre e fecha pelo botão do topbar e fecha ao navegar.
- O layout do dashboard verifica a sessão no servidor e redireciona para o login se não houver; passa nome, cargo e nível para a topbar.
```

---

# Prompt 7 — Clientes: listagem, busca e filtros

```
Etapa 7: tela de listagem de clientes (rota /clientes).

Requisitos:
- Dados carregados no servidor, com paginação de 10 itens, do mais recente para o mais antigo.
- Busca por texto livre em nome, e-mail, Instagram e documento (para documento, comparar só os dígitos). Sanitize o termo antes de montar o filtro.
- Filtros por tipo (todos, pessoa física, pessoa jurídica) e por status (todos, ativos, inativos).
- Busca, filtros e página ficam na URL, para permitir link direto e botão voltar; a paginação preserva os filtros.
- Estado vazio amigável e contador "Mostrando X de Y clientes".

Layout:
- Cabeçalho com título, subtítulo e botão "Novo cliente".
- Cartão com a barra de filtros no topo e a tabela abaixo.
- Colunas: cliente (avatar + nome com link para o detalhe), tipo, CPF/CNPJ formatado, Instagram, e-mail, telefone, status e ações (ver, editar, ativar/desativar).
- A tabela rola na horizontal em telas pequenas.

Os modais das ações serão feitos nas próximas etapas. Deixe um único estado local indicando qual modal está aberto e para qual cliente.
```

---

# Prompt 8 — Clientes: cadastro, edição e detalhes

```
Etapa 8: criar as ações de cliente e seus modais.

Cadastro:
- O usuário escolhe entre pessoa física (CPF) ou jurídica (CNPJ) em dois cartões grandes; trocar o tipo limpa o documento.
- Campos: nome (ou razão social), documento, e-mail, telefone, Instagram e endereço. Todos obrigatórios.
- Máscaras automáticas para CPF, CNPJ e telefone. Instagram é normalizado para começar com "@".
- Validação real dos dígitos de CPF e CNPJ, de e-mail, telefone com DDD e usuário de Instagram. Validar na interface e de novo no servidor.
- Para pessoa jurídica, um botão "Buscar" consulta o CNPJ na BrasilAPI e preenche a razão social. Trate erros de rede e CNPJ não encontrado.
- Documento duplicado retorna uma mensagem clara.
- Registrar quem cadastrou.

Edição:
- Pode alterar nome, e-mail, telefone, Instagram e endereço. Tipo e documento aparecem bloqueados com aviso de "informações protegidas".

Detalhes:
- Modal somente leitura com resumo (avatar, nome, Instagram, status) e informações em cartões com ícones, com atalho para editar.

Ao final de cada ação, atualize a listagem. Erros sempre em português e sem expor detalhes internos.
```

---

# Prompt 9 — Ativar e desativar com auditoria

```
Etapa 9: ativar e desativar clientes.

- O botão de ação na tabela alterna entre desativar e reativar conforme o status atual.
- Ao confirmar, o usuário precisa informar uma justificativa e a própria senha.
- O servidor reconfirma a senha, inverte o status e grava um registro no log com quem fez, quando, qual cliente, novo status e justificativa. Se o log falhar, avisar claramente.
- Nenhum cliente é apagado; o histórico é mantido.
- Reutilize o formulário de confirmação criado na etapa 5.
- Atualize a listagem ao concluir.
```

---

# Prompt 10 — Cliente: página de detalhe

```
Etapa 10: criar a página de detalhe de um cliente (rota /clientes/[id]).

- Busca o cliente no servidor; se não existir, mostra a página 404.
- Link de voltar para a lista.
- Resumo no topo (avatar grande, nome, Instagram, status) e grade com documento formatado, e-mail, telefone, data de cadastro e endereço.
- Estado de carregamento simples enquanto a página é preparada.
```

---

# Prompt 11 — Funcionários (somente administrador)

```
Etapa 11: gestão de funcionários, acessível apenas por administradores (na sidebar, no middleware, na página e em cada action).

Funcionalidades:
- Listagem com busca por nome, cargo ou e-mail e filtro por status. Como são poucos registros, o filtro pode ser feito no navegador. Colunas: funcionário (com "(você)" no próprio usuário), cargo, e-mail, nível, status e ações.
- Cadastro: nome, e-mail, cargo, nível de acesso e senha provisória (mínimo 8 caracteres). A conta é criada na hora, já confirmada, e marcada para troca obrigatória de senha no primeiro acesso. Tratar e-mail já existente.
- Edição: nome, cargo e nível. O e-mail fica bloqueado.
- Ativar e desativar com justificativa, senha e registro no log, igual aos clientes. Desativar também deve impedir o login da pessoa de fato.
- Regras de autoproteção: o administrador não pode desativar a si mesmo nem alterar o próprio nível de acesso (interface bloqueia e o servidor também).
```

---

# Prompt 12 — Perfil do usuário

```
Etapa 12: página "Meu perfil", acessível a qualquer usuário ativo.

Dois blocos independentes, cada um com seu próprio botão, mensagem de sucesso e de erro:
1) Dados pessoais: nome, telefone (com máscara, opcional) e e-mail. O cargo aparece bloqueado com a dica "definido pelo administrador". Trocar o e-mail exige informar a senha atual (o campo só aparece quando o e-mail é alterado) e o novo e-mail não pode estar em uso.
2) Alterar senha: senha atual, nova senha e confirmação. Mínimo de 8 caracteres, confirmação igual e nova diferente da atual.

Complete também a tela de primeiro acesso: a nova senha não pode ser igual à provisória; ao salvar, remove a exigência de troca e redireciona para clientes.

Depois de salvar os dados, a topbar deve refletir o novo nome.
```

---

# Prompt 13 — Revisão de segurança e testes

```
Etapa 13: faça uma auditoria completa, sem criar funcionalidades novas.

Segurança:
- Toda Server Action valida a sessão; as de funcionários exigem administrador.
- A chave de serviço só é usada em código de servidor isolado.
- Nenhuma chave real está em arquivo versionado e todos os .env estão no .gitignore.
- As regras do banco (RLS e proteções de colunas) funcionam mesmo se alguém burlar a interface: tente alterar nível, status e documento como funcionário comum.
- O cadastro público está desligado no Supabase.

Teste manual (me entregue como checklist e execute o que for possível):
- Login válido, senha errada e usuário inativo.
- Fluxo de primeiro acesso.
- Cadastro, edição, busca, filtros e paginação de clientes, incluindo CPF/CNPJ inválido e duplicado.
- Ativar e desativar com justificativa, senha incorreta e conferência do log.
- Acesso indevido a /funcionarios por funcionário comum.
- Autoproteção do administrador.
- Perfil: troca de e-mail e de senha.
- Responsividade em tela larga, média e de celular.

Entregue um relatório com os problemas encontrados, o que foi corrigido e os riscos restantes.
```

---

# Prompt 14 — Acabamento e deploy

```
Etapa 14: preparar para produção.

- Rode o build e corrija avisos e imports não usados.
- Melhore acessibilidade: fechar modais com a tecla Esc, rótulos em todos os campos e estados de carregamento nos botões.
- Atualize o README com pré-requisitos, passo a passo do Supabase, variáveis de ambiente e criação do primeiro administrador.
- Configure o deploy na Vercel com as variáveis de ambiente e ajuste a URL do site no Supabase para o domínio de produção.
```
