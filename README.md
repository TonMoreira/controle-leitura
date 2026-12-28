# Estante — Controle de Leitura

Aplicação web responsiva (PC e celular) para controlar a leitura de **livros físicos**, com login e senha, dashboard de métricas, busca de livros online e acompanhamento de progresso página por página.

## Funcionalidades

- **Login e cadastro com senha**: acesso protegido por conta com hash SHA-256 (Web Crypto API), opção de manter conectado e logout.
- **Dashboard de leitura**:
  - Métricas principais: livros na estante, lendo agora, concluídos, páginas lidas, progresso geral e sequência ativa de dias lendo.
  - Meta anual configurável com barra de progresso.
  - Gráficos interativos (Chart.js): páginas lidas nos últimos 7 dias e distribuição por status.
  - Seção **Continuar lendo** para atualizar rapidamente a página atual.
- **Biblioteca pessoal**:
  - Começa vazia para você montar sua própria estante.
  - Botão **Adicionar livro** com busca via **Google Books API** (e fallback automático para **Open Library API**).
  - Opção de **Cadastro manual** caso sua edição física não apareça na busca.
  - Filtros por status (`Todos`, `Lendo`, `Quero ler`, `Concluídos`), busca interna e ordenação.
- **Detalhes e progresso por página**:
  - Edição do total de páginas, editora, ano, gênero, ISBN e notas/citações pessoais.
  - Controle da página atual via campo numérico, slider ou botões rápidos (`+1`, `+5`, `+10`, `+20` e `Concluir`).
  - Cálculo automático da porcentagem de leitura e atualização de status.
  - Avaliação de 1 a 5 estrelas.
- **Backup em JSON**: exporte e importe sua biblioteca facilmente para mover seus dados entre PC e celular.
- **Tema escuro e claro** com layout adaptado para desktop (sidebar) e celular (barra de navegação inferior).

## Tecnologias

- HTML5
- CSS3 (responsivo, Dark/Light mode)
- JavaScript (ES6+)
- **Supabase** (Auth + Postgres com Row Level Security)
- Chart.js
- Google Books API & Open Library API

## Sincronização na nuvem

Os dados de login, biblioteca, progresso por página, notas, avaliações e meta anual são salvos no **Supabase** (`sa-east-1`), com isolamento por usuário via **RLS (Row Level Security)**. Assim você pode entrar com o mesmo e-mail e senha no PC e no celular com tudo sincronizado automaticamente.
