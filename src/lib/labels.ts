// pt-BR labels for backend enum values shown in the broker UI.

const DIVERGENCE_REASONS: Record<string, string> = {
  unmatched_policy: "apólice não encontrada na carteira",
  nonpositive_commission: "comissão zerada ou negativa",
  premium_mismatch: "prêmio diferente do da apólice",
};

export function divergenceReasonLabel(reason: string): string {
  return DIVERGENCE_REASONS[reason] ?? reason;
}

const CLAIM_STAGES: Record<string, string> = {
  collecting: "coletando dados",
  classified: "classificado",
  open: "aberto",
  escalated: "escalado",
  closed: "encerrado",
};

export function claimStageLabel(stage: string): string {
  return CLAIM_STAGES[stage] ?? stage;
}

const POLICY_STATUSES: Record<string, string> = {
  pending: "pendente",
  active: "ativa",
  expired: "vencida",
  cancelled: "cancelada",
};

export function policyStatusLabel(status: string): string {
  return POLICY_STATUSES[status] ?? status;
}

const CONVERSATION_STATUSES: Record<string, string> = {
  bot: "com o agente",
  human: "com humano",
  closed: "encerrada",
};

export function conversationStatusLabel(status: string): string {
  return CONVERSATION_STATUSES[status] ?? status;
}

const LOG_SOURCES: Record<string, string> = {
  system_message: "mensagem do sistema",
  failed_message: "mensagem que falhou",
  failed_invoice: "nota que falhou",
};

export function logSourceLabel(source: string): string {
  return LOG_SOURCES[source] ?? source;
}

const CLAIM_TYPES: Record<string, string> = {
  collision: "colisão",
  glass: "vidro",
  theft: "roubo/furto",
  fire: "incêndio",
  flood: "alagamento",
  other: "outro",
};

export function claimTypeLabel(type: string | null): string {
  if (!type) return "tipo não informado";
  return CLAIM_TYPES[type] ?? type;
}

const CLAIM_SEVERITIES: Record<string, string> = {
  simple: "simples",
  severe: "grave",
};

export function claimSeverityLabel(severity: string | null): string {
  if (!severity) return "—";
  return CLAIM_SEVERITIES[severity] ?? severity;
}

const APPROVAL_KINDS: Record<string, string> = {
  invoice_issue: "emissão de nota fiscal",
  claim_escalation: "escalação de sinistro",
  daily_report: "relatório diário",
};

export function approvalKindLabel(kind: string): string {
  return APPROVAL_KINDS[kind] ?? kind;
}

const INTEGRATIONS: Record<string, string> = {
  whatsapp: "WhatsApp",
  invoice_provider: "Emissão de nota fiscal",
  llm: "Modelo de IA (LLM)",
  insurer_portals: "Portais das seguradoras",
};

export function integrationLabel(key: string): string {
  return INTEGRATIONS[key] ?? key;
}

const AUDIT_ACTIONS: Record<string, string> = {
  created: "criada",
  approved: "aprovada",
  rejected: "rejeitada",
  expired: "expirada",
  executed: "executada",
  execution_failed: "falha na execução",
  discarded: "descartada",
  notified: "notificada",
  tenant_profile_updated: "perfil da corretora atualizado",
  audit_exported: "auditoria exportada",
};

export function auditActionLabel(action: string): string {
  return AUDIT_ACTIONS[action] ?? action;
}

export const AUDIT_ACTION_OPTIONS = Object.keys(AUDIT_ACTIONS);

const AUDIT_ENTITY_TYPES: Record<string, string> = {
  approval: "solicitação de aprovação",
  tenant: "corretora",
  audit_export: "exportação de auditoria",
};

export function auditEntityTypeLabel(entityType: string): string {
  return AUDIT_ENTITY_TYPES[entityType] ?? entityType;
}

export const AUDIT_ENTITY_TYPE_OPTIONS = Object.keys(AUDIT_ENTITY_TYPES);

const AUDIT_ACTOR_TYPES: Record<string, string> = {
  human: "usuário",
  system: "sistema",
};

export function auditActorTypeLabel(actorType: string): string {
  return AUDIT_ACTOR_TYPES[actorType] ?? actorType;
}

export const AUDIT_ACTOR_TYPE_OPTIONS = Object.keys(AUDIT_ACTOR_TYPES);
