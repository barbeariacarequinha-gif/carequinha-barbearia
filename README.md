# Carequinha Barbearia

Painel da equipe: agenda, clientes, planos, estoque, caixa e comissões.

- `public/` é o site (HTML, CSS e JavaScript, sem etapa de build).
- `supabase/migrations/` é o banco, com as regras de quem vê o quê.
- `supabase/functions/criar-acesso/` cria o login de novos colaboradores.
- Publicação: Cloudflare, ligada à branch `main` (`wrangler.jsonc`).

A chave em `public/js/config.js` é pública de propósito. Nunca coloque aqui a chave `service_role` nem senhas.
