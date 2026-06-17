import { LogOut, Plus, Share2, UserPlus } from "lucide-react";

export default function CommunityActions({ joined, onToggleJoin, onShareMaterial, onCreatePost }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={onToggleJoin} className={joined ? "ce-chip" : "ce-primary-button"}>
        {joined ? <LogOut size={17} /> : <UserPlus size={17} />}
        {joined ? "Sair" : "Entrar"}
      </button>
      <button onClick={onShareMaterial} className="ce-chip">
        <Share2 size={16} />
        Compartilhar material
      </button>
      <button onClick={onCreatePost} className="ce-chip">
        <Plus size={16} />
        Criar post
      </button>
    </div>
  );
}
