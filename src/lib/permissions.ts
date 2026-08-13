export const Permissions = {
  ADMINISTRATOR: 1n << 0n, // 1
  MANAGE_SERVER: 1n << 1n, // 2
  MANAGE_ROLES: 1n << 2n, // 4
  MANAGE_CHANNELS: 1n << 3n, // 8
  KICK_MEMBERS: 1n << 4n, // 16
  BAN_MEMBERS: 1n << 5n, // 32
  CREATE_INVITE: 1n << 6n, // 64
  CHANGE_NICKNAME: 1n << 7n, // 128
  SEND_MESSAGES: 1n << 8n, // 256
  EMBED_LINKS: 1n << 9n, // 512
  ATTACH_FILES: 1n << 10n, // 1024
  READ_MESSAGE_HISTORY: 1n << 11n, // 2048
  CONNECT: 1n << 12n, // 4096
  SPEAK: 1n << 13n, // 8192
  STREAM: 1n << 14n, // 16384
  MOVE_MEMBERS: 1n << 15n, // 32768
  MUTE_MEMBERS: 1n << 16n, // 65536
  DEAFEN_MEMBERS: 1n << 17n, // 131072
} as const;

export type PermissionKey = keyof typeof Permissions;

export interface PermissionDefinition {
  key: PermissionKey;
  name: string;
  description: string;
  category: "Geral" | "Texto" | "Voz" | "Moderação";
  flag: bigint;
}

export const PERMISSION_LIST: PermissionDefinition[] = [
  {
    key: "ADMINISTRATOR",
    name: "Administrador",
    description: "Concede todas as permissões e contorna todas as restrições de canal.",
    category: "Geral",
    flag: Permissions.ADMINISTRATOR,
  },
  {
    key: "MANAGE_SERVER",
    name: "Gerenciar Servidor",
    description: "Permite alterar o nome e as configurações gerais do servidor.",
    category: "Geral",
    flag: Permissions.MANAGE_SERVER,
  },
  {
    key: "MANAGE_ROLES",
    name: "Gerenciar Cargos",
    description: "Permite criar, editar e excluir cargos abaixo do cargo mais alto do usuário.",
    category: "Geral",
    flag: Permissions.MANAGE_ROLES,
  },
  {
    key: "MANAGE_CHANNELS",
    name: "Gerenciar Canais",
    description: "Permite criar, editar e excluir canais e categorias.",
    category: "Geral",
    flag: Permissions.MANAGE_CHANNELS,
  },
  {
    key: "CREATE_INVITE",
    name: "Criar Convites",
    description: "Permite gerar códigos de convite para novos membros entrarem no servidor.",
    category: "Geral",
    flag: Permissions.CREATE_INVITE,
  },
  {
    key: "CHANGE_NICKNAME",
    name: "Alterar Apelido",
    description: "Permite alterar o próprio apelido no servidor.",
    category: "Geral",
    flag: Permissions.CHANGE_NICKNAME,
  },
  {
    key: "KICK_MEMBERS",
    name: "Expulsar Membros",
    description: "Permite expulsar membros que tenham cargos inferiores.",
    category: "Moderação",
    flag: Permissions.KICK_MEMBERS,
  },
  {
    key: "BAN_MEMBERS",
    name: "Banir Membros",
    description: "Permite banir e desbanir membros do servidor.",
    category: "Moderação",
    flag: Permissions.BAN_MEMBERS,
  },
  {
    key: "MOVE_MEMBERS",
    name: "Mover Membros",
    description: "Permite mover participantes entre diferentes canais de voz.",
    category: "Moderação",
    flag: Permissions.MOVE_MEMBERS,
  },
  {
    key: "MUTE_MEMBERS",
    name: "Silenciar Membros",
    description: "Permite silenciar o microfone de outros membros em canais de voz.",
    category: "Moderação",
    flag: Permissions.MUTE_MEMBERS,
  },
  {
    key: "DEAFEN_MEMBERS",
    name: "Ensurdecer Membros",
    description: "Permite ensurdecer o áudio de outros membros em canais de voz.",
    category: "Moderação",
    flag: Permissions.DEAFEN_MEMBERS,
  },
  {
    key: "SEND_MESSAGES",
    name: "Enviar Mensagens",
    description: "Permite enviar mensagens nos canais de texto.",
    category: "Texto",
    flag: Permissions.SEND_MESSAGES,
  },
  {
    key: "EMBED_LINKS",
    name: "Inserir Links",
    description: "Permite exibir prévias em links compartilhados.",
    category: "Texto",
    flag: Permissions.EMBED_LINKS,
  },
  {
    key: "ATTACH_FILES",
    name: "Anexar Arquivos",
    description: "Permite fazer upload de fotos e arquivos nos canais.",
    category: "Texto",
    flag: Permissions.ATTACH_FILES,
  },
  {
    key: "READ_MESSAGE_HISTORY",
    name: "Ler Histórico de Mensagens",
    description: "Permite visualizar mensagens anteriores no canal.",
    category: "Texto",
    flag: Permissions.READ_MESSAGE_HISTORY,
  },
  {
    key: "CONNECT",
    name: "Conectar",
    description: "Permite entrar e ouvir em canais de voz.",
    category: "Voz",
    flag: Permissions.CONNECT,
  },
  {
    key: "SPEAK",
    name: "Falar",
    description: "Permite transmitir voz no canal conectado.",
    category: "Voz",
    flag: Permissions.SPEAK,
  },
  {
    key: "STREAM",
    name: "Transmitir Vídeo / Tela",
    description: "Permite compartilhar tela ou ativar câmera no canal de voz.",
    category: "Voz",
    flag: Permissions.STREAM,
  },
];

/**
 * Verifica se um conjunto de permissões (número ou bigint) possui uma permissão específica.
 * Administradores sempre possuem todas as permissões.
 */
export function hasPermission(
  userPermissions: number | bigint | null | undefined,
  permission: bigint
): boolean {
  if (userPermissions == null) return false;
  const userBig = BigInt(userPermissions);
  // Se for administrador, tem todas as permissões
  if ((userBig & Permissions.ADMINISTRATOR) === Permissions.ADMINISTRATOR) {
    return true;
  }
  return (userBig & permission) === permission;
}

/**
 * Combina uma lista de flags em um único número de permissão (bigint).
 */
export function combinePermissions(flags: bigint[]): bigint {
  return flags.reduce((acc, flag) => acc | flag, 0n);
}

/**
 * Converte um valor numérico de permissões em um array de PermissionKey ativas.
 */
export function getActivePermissionKeys(permissions: number | bigint): PermissionKey[] {
  const permBig = BigInt(permissions);
  return PERMISSION_LIST.filter((p) => (permBig & p.flag) === p.flag).map(
    (p) => p.key
  );
}
