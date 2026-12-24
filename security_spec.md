# Especificação de Segurança — Flor de Juá Moda Praia

## 1. Invariantes de Dados
1. Qualquer visitante pode listar e visualizar apenas peças com `isPaused == false` em `/products`.
2. Peças com `isPaused == true` só podem ser lidas ou listadas por administradores verificados (`isAdmin()`).
3. Apenas administradores verificados (`request.auth != null && request.auth.token.email_verified == true` e sendo o e-mail proprietário inicial `lucassantos30tao@gmail.com` OU existindo documento em `/admins/{request.auth.uid}`) podem criar, atualizar ou excluir peças em `/products`.
4. Campos `createdBy` e `createdAt` são imutáveis após a criação; `createdAt` na criação e `updatedAt` em criação/atualização devem ser exatamente `request.time`.
5. Nenhum campo extra ("shadow field") é aceito em `/products` ou `/admins`.
6. Apenas o administrador inicial verificado (`isBootstrappedAdmin()`) pode conceder ou revogar acessos em `/admins`.
7. Document IDs devem respeitar `^[a-zA-Z0-9_\-]+$` e tamanho `<= 128`.

## 2. Payloads Adversariais ("Dirty Dozen")
1. **Cliente sem login cria produto**: `POST /products/p1` sem `request.auth` -> `PERMISSION_DENIED`.
2. **Cliente autenticado comum cria produto**: UID fora de `/admins` e e-mail diferente -> `PERMISSION_DENIED`.
3. **Spoofing de e-mail não verificado**: `email == 'lucassantos30tao@gmail.com'` com `email_verified == false` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: payload de criação com campo extra `isAdmin: true` -> `PERMISSION_DENIED`.
5. **Poisoning de ID**: `productId` com 500 caracteres ou espaços/caracteres inválidos -> `PERMISSION_DENIED`.
6. **Falsificação de `createdBy`**: `createdBy != request.auth.uid` -> `PERMISSION_DENIED`.
7. **Timestamp manipulado pelo cliente**: `createdAt` diferente de `request.time` -> `PERMISSION_DENIED`.
8. **Alteração de campo imutável em update**: update tentando mudar `createdBy` ou `createdAt` -> `PERMISSION_DENIED`.
9. **Categoria inválida**: `category: "eletronicos"` -> `PERMISSION_DENIED`.
10. **Tamanhos fora da allowlist ou array vazio**: `sizes: []` ou `sizes: ["XXXXL"]` -> `PERMISSION_DENIED`.
11. **URL maliciosa em `image`**: `image: "javascript:alert(1)"` -> `PERMISSION_DENIED`.
12. **Vazamento de item pausado em `list` público**: query pública sem `where('isPaused', '==', false)` -> `PERMISSION_DENIED`.
