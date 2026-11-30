# EventHub 
# Módulo: Corporate

**Gestão inteligente de eventos corporativos.** O EventHub é um MVP web acadêmico que reúne, em uma interface, o planejamento de eventos, o controle de vagas e o acompanhamento de participantes.

## Problema e proposta

Organizadores de empresas, instituições de ensino e produtoras podem depender de planilhas, formulários, anotações e canais de comunicação separados para cuidar de um mesmo evento. Essa dispersão dificulta encontrar informações atualizadas, acompanhar inscrições e controlar a capacidade.

O EventHub propõe centralizar essas tarefas: a pessoa organizadora entra no painel, cadastra o evento, associa palestrantes, acompanha participantes e inscrições e consulta indicadores e relatórios. A proposta é reduzir trabalho manual e facilitar o acompanhamento da equipe.

## Público-alvo

- Organizadores de eventos corporativos e empresariais.
- Empresas, escolas, universidades e centros de treinamento.
- Produtores de eventos culturais e organizadores independentes.

## O que o MVP oferece

- Login com mostrar/ocultar senha, validação dos campos e bloqueio após 3 tentativas erradas.
- Recuperação de senha (envio de e-mail simulado) e criação de acesso: conta para empresa-cliente (com código) ou pedido de contato para interessados.
- Dashboard com indicadores, gráfico de inscrições, próximos eventos e atividade recente.
- Cadastro, edição, pesquisa, filtro, detalhes e exclusão de eventos.
- Listas de eventos e participantes com DataTables (pesquisa, ordenação e paginação).
- Cadastro de participantes com CPF, e-mail e telefone; bloqueio de CPF e inscrição duplicados.
- Controle de capacidade, inscrições, cancelamentos e check-in.
- Cadastro de palestrantes e programação de atividades.
- Detalhes do evento com vagas, palestrantes e previsão do tempo salva.
- Relatórios de ocupação, check-in e receita estimada.
- Tema claro/escuro persistido no navegador.
- Notificações de sucesso e erro nas operações.
- Endereço do evento preenchido automaticamente pelo CEP (BrasilAPI).
- Alerta de feriado nacional na data do evento (BrasilAPI).
- Mapa do local nos detalhes do evento (OpenStreetMap).
- Ingresso com QR Code (QR Server) e check-in pelo código do ingresso.
- Certificado de participação para quem fez check-in, pronto para imprimir ou salvar em PDF.
- Agenda pública (sem login) com eventos abertos ao público, destaque (anúncio) e compartilhamento no WhatsApp.
- Inscrição pelo próprio participante: gratuito gera o ingresso na hora; pago fica pendente até o organizador confirmar o pagamento (link de pagamento externo).
- Eventos privados com lista de convidados, código de acesso e envio da divulgação do evento por e-mail direto pelo sistema (EmailJS), com modelo em HTML e imagem do evento. Sem EmailJS configurado, o envio abre o programa de e-mail (`mailto:`).
- Aba Anúncios: 3 modelos (Clássico, Minimalista e Com imagem) para montar o anúncio do evento, com cor, textos e QR Code; imprimir/salvar PDF, copiar o texto para redes sociais, compartilhar no WhatsApp e enviar por e-mail em massa (lista digitada, importada de .csv/.txt ou participantes cadastrados; até 50 por envio).

## Requisitos da atividade

| Requisito | Situação no MVP |
|---|---|
| Login e mostrar/ocultar senha | Login demonstrativo; credenciais fixas para apresentação |
| Criar, editar e excluir eventos | Implementado |
| Cadastro e pesquisa de participantes | Implementado; DataTables fornece pesquisa, ordenação e paginação |
| Cadastro de palestrantes | Implementado |
| Dashboard e relatórios | Implementados |
| Modo claro/escuro persistente | Implementado com `localStorage` |
| DataTables em eventos e participantes | Implementado |
| Geocodificação com API Ninjas | Implementada; retorna coordenadas e dados do local |
| Previsão com Open-Meteo | Implementada; API aberta (sem chave), previsão até 16 dias |
| Notificações de sucesso e erro | Implementadas |
| Interface responsiva | Estilos adaptados para telas menores |
| Persistência local | Dados guardados no `localStorage` |
| CEP preenche o endereço do evento | Implementado com BrasilAPI |

## Executar

1. Clone ou baixe o repositório.
2. Abra a pasta com um servidor estático, por exemplo, Live Server no VS Code.
3. Acesse `index.html` pelo servidor.
4. Entre com `admin@eventhub.com` e `123456`.

Versão publicada: https://ederlanesilva16-hub.github.io/EventHub/

Não é necessário instalar dependências. jQuery, DataTables, Bootstrap Icons e fontes são carregados por CDN, então é preciso ter conexão com a internet.

## Configurar as APIs

Só a API Ninjas precisa de chave: cole-a no arquivo `js/config.js` (não há campo de chave na tela). As APIs usadas são:

- **API Ninjas:** gere uma chave em [api-ninjas.com](https://api-ninjas.com/). Ela geocodifica a cidade e retorna latitude, longitude, estado e país.
- **Open-Meteo:** não precisa de chave. No formulário de evento, informe a cidade e a data e clique em **Consultar localização e clima**. O resultado aparece no formulário e nos detalhes do evento.

A previsão da Open-Meteo cobre os próximos 16 dias, por coordenadas (latitude e longitude da API Ninjas). Atenção: num site sem servidor, a chave fica visível para quem abrir o código. Use chaves do plano gratuito e gere chaves novas depois da apresentação; em produção, as chaves ficariam em um backend.

## Divulgação de eventos por e-mail (EmailJS)

1. Crie uma conta gratuita em emailjs.com e conecte seu e-mail em **Email Services**.
2. Em **Email Templates**, crie um modelo: assunto `Divulgação: {{event_name}}`, destinatário `{{to_email}}` e, no conteúdo (editor de código), cole o HTML do arquivo `modelo-divulgacao-emailjs.html`.
3. Crie um segundo modelo para o anúncio: assunto `{{ad_headline}} {{ad_title}}`, destinatário `{{to_email}}` e o HTML do arquivo `modelo-anuncio-emailjs.html`.
4. Copie o Service ID, os dois Template IDs (`templateId` e `adTemplateId`) e a Public Key para `js/email-config.js`.

## Fluxo demonstrável

```text
Login → Dashboard → Cadastrar evento → Associar palestrantes
     → Gerenciar participantes e inscrições → Check-in → Relatórios
```

## Tecnologias e estrutura

HTML5, CSS3 (Flexbox, Grid Layout, variáveis e media queries mobile first), JavaScript, jQuery (`$.ajax`), DataTables, Bootstrap Icons, API Ninjas, Open-Meteo e BrasilAPI.

```text
.
├── index.html             # aplicação de página única e suas telas
├── css/
│   └── style.css
├── js/
│   ├── app.js             # login, tema, navegação, cadastros, dashboard e relatórios
│   └── integrations.js    # chamadas às APIs com $.ajax
├── .gitignore
└── README.md
```

## Escopo e limitações

Este projeto é um MVP de interface. O login é simulado, os dados ficam apenas no navegador e não há backend, banco compartilhado, autenticação real, envio de e-mails ou processamento de pagamentos. O CPF tem validação de 11 dígitos e duplicidade, mas ainda não valida matematicamente os dígitos verificadores. A previsão do tempo depende de chaves configuradas e da janela de cinco dias da API.

## Texto curto para apresentação

Organizadores de eventos muitas vezes precisam distribuir informações entre planilhas, formulários e anotações, o que dificulta acompanhar participantes e vagas. O EventHub Corporate reúne a gestão em uma plataforma web: permite cadastrar eventos, organizar participantes e palestrantes e acompanhar resultados em um dashboard. Este MVP demonstra o fluxo de gestão; inscrições e dados ainda são locais e não representam uma plataforma de produção.
