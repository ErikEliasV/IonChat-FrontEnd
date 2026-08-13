# Pesquisa de Mercado — Plataformas de Comunicação & Voz

Este documento analisa as principais plataformas de comunicação em tempo real (**Discord**, **TeamSpeak**, **Skype** e **Microsoft Teams**) para subsidiar as decisões arquiteturais, de experiência do usuário (UX) e de interface (UI) do **IonChat**.

> **Nota Metodológica:** A análise combina dados de benchmark da indústria, arquitetura técnica de protocolos (WebRTC, Opus, STOMP) e padrões consolidados de usabilidade desktop e web.

---

## 1. Tabela Comparativa de Recursos

| Dimensão | Discord | TeamSpeak (TS3 / TS5) | Skype | Microsoft Teams |
| :--- | :--- | :--- | :--- | :--- |
| **Chat de Texto** | Canais persistentes organizados por categorias em servidores (guilds) + Threads e DMs. Formatação rica (Markdown), embeds, reações e replies encadeados. | Canais de texto atrelados a salas de voz ou abas de chat de servidor. Historicamente básico; TS5 adicionou suporte a markdown e mensagens offline. | Conversas soltas (DMs e grupos ad-hoc). Histórico em nuvem contínuo, sem divisão temática em canais. | Equipes divididas em canais por assunto + Conversas/Chats avulsos 1:1 e grupos. Formatação rica, abas de arquivos e plugins corporativos. |
| **Canais de Voz** | **Salas persistentes sempre abertas**: entrar é tão simples quanto um clique (drop-in/drop-out). Sem necessidade de "ligar" ou "atender". | **Salas persistentes e hierárquicas**: estrutura em árvore de diretórios. Transição instantânea com um clique. | **Chamadas sob demanda**: modelo telefônico ("discar" e "atender"). Não há salas de voz abertas contínuas. | **Reuniões sob demanda / agendadas**: canais possuem opção "Reunir agora", mas funcionam como sessões com início/fim delimitados. |
| **Vídeo & Compartilhamento de Tela** | Até 1080p/60fps (com Nitro ou limite base de 720p/30fps). Grid dinâmico com foco no orador ativo ou tela compartilhada. Picture-in-picture. | TS3: Inexistente nativamente. TS5: Adicionado recentemente com suporte a chamadas de vídeo 1:1 e pequenas salas com foco em baixo consumo. | Vídeo em grade até 1080p. Compartilhamento de tela e áudio do sistema com foco em chamadas individuais ou familiares. | Até 49 vídeos simultâneos (7x7), Modo Conferência (Together Mode), compartilhamento de tela com controle remoto e otimização para slides. |
| **Cargos & Permissões** | Sistema de cargos (Roles) hierárquicos com **máscara de bits (bitfield)**. Herança por servidor com sobreposição (overrides) por canal/categoria. | Sistema extremamente granular de permissões numéricas em camadas (Server Group, Client, Channel, Channel Group). Altamente complexo. | Papéis simplificados (Administrador vs. Membro comum em chats em grupo). Sem permissões granulares por recurso. | Papéis fixos por equipe (Proprietário, Membro, Convidado) com políticas gerenciadas centralmente pelo Azure AD / M365. |
| **Convites & Entrada em Grupos** | Links curtos (`discord.gg/code`) configuráveis com prazo de expiração e limite de usos. Entrada instantânea sem aprovação (salvo regras de moderação). | Conexão por IP:Porta ou "Server Nickname" com senha de canal/servidor ou chave de privilégio (privilege key). | Link de convite direto para o grupo ou adição manual por e-mail/telefone/Live ID. | Convites por e-mail institucional, código de equipe ou provisionamento automático via Active Directory da organização. |
| **Notificações & Presença** | Status: **Online**, **Ausente (Idle)**, **Ocupado/Não Perturbe (DND)**, **Invisível**, **Offline**. Notificações push/desktop configuráveis por servidor/canal (@everyone, @here, @role, @user). | Presença binária na sala/servidor (conectado ou não). Status de microfone mutado/headphone mutado e "away" com mensagem de texto. | Status: Ativo, Ausente, Não Incomodar, Invisível, Offline. Notificações globais ou por chat com banner popup. | Status sincronizado com calendário do Outlook (Em reunião, Apresentando, Em foco, Ausente, Ocupado). Notificações de feed de atividades. |
| **Bots & Integrações** | Ecossistema massivo via REST API, Webhooks e WebSockets (Gateway). Bots de moderação, música, alertas e minigames. | Plugins locais em C++/Lua, bots de áudio gerenciados via clientes dedicados (ex: SinusBot) e ServerQuery via Telnet/SSH. | Integrações legadas mínimas (bots Skype simples). | Power Automate, Webhooks, bots via Microsoft Bot Framework e apps de produtividade integrados (Jira, Trello, Asana). |
| **Plataformas & Modelo de Negócio** | Web, Windows, macOS, Linux, iOS, Android, Consoles (Xbox/PS5). **Freemium** (Discord Nitro para cosméticos e streams de alta qualidade). | Windows, macOS, Linux, iOS, Android. **Licenciamento de Servidor**: Servidores gratuitos até 32 slots; licenças pagas para maiores capacidades. | Web, Windows, macOS, Linux, iOS, Android. **Freemium** (gratuito para Skype-to-Skype; créditos para chamadas telefônicas PSTN). | Web, Windows, macOS, Linux, iOS, Android. **SaaS Corporativo** integrado ao Microsoft 365 (planos Business/Enterprise). |
| **Percepção de Leveza & Latência** | Moderada a Pesada (Electron no desktop, alto consumo de RAM e GPU ao longo do tempo). Latência de voz WebRTC muito baixa (~20-50ms). | **Extremamente Leve** (C++ nativo, consumo mínimo de CPU/RAM <50MB). Latência de voz ultrabaixa e codec Opus customizado. | Moderada (Electron moderno). Latência variável focada em telecomunicação ponto a ponto e servidores de relay. | Pesada (Chromium/WebView2/React/Electron). Alto consumo de memória devido a múltiplos processos de telemetria e colaboração. |

---

## 2. Análise Crítica dos Modelos de Interação

### 2.1 Discord: O Padrão Ouro de Comunicação Comunitária
- **Por que venceu:** O Discord unificou a persistência de salas de voz do TeamSpeak com a riqueza visual e textual de ferramentas modernas (Slack/IRC). O paradigma de "estar no canal de voz" sem precisar convidar ninguém criou o efeito de sala de estar digital (*digital living room*).
- **Pontos Fortes:** Layout de 3 colunas altamente ergonômico, convites por link rápido, roles hierárquicos e voz drop-in com WebRTC.
- **Pontos Fracos:** App desktop pesado baseado em Electron com degradação de performance em sessões longas e servidores com milhares de membros.

### 2.2 TeamSpeak: Eficiência e Foco Estrito em Voz
- **Por que é respeitado:** Criado por e para gamers competitivos, o TeamSpeak trata áudio como prioridade absoluta zero. O overhead de renderização visual é inexistente.
- **Lições pro IonChat:** A qualidade do áudio (codecs, echo cancellation, jitter buffering) e a latência de áudio não podem ser comprometidas por renderizações de UI desnecessárias.

### 2.3 Skype & Microsoft Teams: Paradigmas Corporativos e Telefônicos
- **Por que não atendem o usuário casual/gamer:** A dinâmica de "agendar reunião" ou "fazer uma chamada" exige esforço cognitivo e consentimento mútuo síncrono ("atender"), o que destrói a espontaneidade da conversa casual.

---

## 3. O que isso significa pro IonChat

A pesquisa de mercado orienta as seguintes decisões diretas de UI, UX e arquitetura técnica para o **IonChat**:

### 1. Layout de Três Colunas Fixo e Ergonômico (Padrão Discord)
- **Coluna 1 (Rail de Servidores à esquerda):** Largura de 72px com ícones arredondados de servidores, transição suave para squircle ao focar/hover, badge de notificações e botão de Home/Amigos no topo.
- **Coluna 2 (Sidebar de Navegação):** Largura de 240px contendo nome/menu do servidor, categorias colapsáveis, canais de texto (`#`) e voz (`🔊`), e no rodapé a barra do usuário logado (avatar, status picker, botões de rápido mute/deafen/settings).
- **Coluna 3 (Área Central):** Ocupa o restante da tela para o chat de mensagens ou estágio de vídeo/tela quando em chamada de voz.
- **Coluna 4 (Lista de Membros à direita):** Drawer colapsável de 240px com membros agrupados pelos cargos de maior hierarquia (*hoisted*), indicando status de presença em tempo real.

### 2. Voz Persistente "Drop-in / Drop-out" com LiveKit
- Clicar em um canal de voz conecta o usuário imediatamente à sala de áudio/vídeo WebRTC via LiveKit sem telas intermediárias de confirmação.
- Manter uma **Barra de Conexão de Voz Ativa** persistente na base da sidebar quando o usuário navegar para outros canais de texto ou aba de amigos, permitindo silenciar o microfone, mutar áudio (*deafen*) ou desconectar a qualquer momento.

### 3. Densidade de Informação Alta (High Density)
- O IonChat é uma ferramenta de produtividade e comunicação intensiva. A interface deve priorizar visibilidade de canais, histórico legível de chat, lista de membros e status em uma única visão sem desperdício de espaço em branco.

### 4. Gestão de Cargos e Permissões Baseada em Bitmask
- Adoção de cálculo de permissões bit a bit (`int64`), espelhando o modelo de alto desempenho do Discord/Spring backend, permitindo checagens rápidas de permissão local na UI (ex: esconder botão de stream se `STREAM` não estiver ativo, esconder kick/ban se não tiver `KICK_MEMBERS`/`BAN_MEMBERS`).

### 5. Indicadores Visuais de Presença e Status Imediatos
- Indicador colorido acoplado ao avatar do usuário em todos os pontos da aplicação:
  - 🟢 **Online** (`#22c55e`)
  - 🟡 **Ausente / Idle** (`#eab308`)
  - 🔴 **Não Perturbe / DND** (`#ef4444`)
  - ⚪ **Invisível / Offline** (`#6b7280`)

### 6. Sistema de Convites por Link Curto
- Modal rápido com geração de código (`/api/v1/servers/{id}/invites`) com botão de cópia em um clique e feedback visual imediato.

### 7. Performance e Leveza na Web (e Futuro Desktop)
- Construção como **Next.js SPA Estática (`output: 'export'`)** com renderização client-side otimizada, eliminando re-renders supérfluos na lista de mensagens e nos grids de WebRTC para garantir baixo consumo de CPU/RAM.

---
*Documento aprovado como diretriz de design e produto para as fases de desenvolvimento do IonChat.*
