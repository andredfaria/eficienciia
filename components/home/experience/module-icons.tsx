import { Bot, Cable, Database, Filter, MessageCircle, Server, Workflow, type LucideProps } from 'lucide-react';
import type { ModuleId } from '../content/experience';

const icons: Record<ModuleId, React.ComponentType<LucideProps>> = {
  whatsapp: MessageCircle,
  crm: Filter,
  erp: Server,
  apis: Cable,
  database: Database,
  automation: Workflow,
  agents: Bot,
};

export function ModuleIcon({ id, className }: { id: ModuleId; className?: string }) {
  const Icon = icons[id];
  return <Icon className={className} strokeWidth={1.8} aria-hidden />;
}
