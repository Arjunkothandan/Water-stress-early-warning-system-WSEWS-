export function getRiskColor(category: string): string {
  switch (category?.toLowerCase()) {
    case 'safe':
      return "hsl(180, 80%, 40%)"; // Teal
    case 'watch':
      return "hsl(200, 80%, 60%)"; // Light Blue
    case 'moderate':
      return "hsl(40, 90%, 50%)"; // Amber
    case 'high':
      return "hsl(25, 90%, 50%)"; // Orange
    case 'critical':
      return "hsl(0, 84%, 60%)"; // Red
    default:
      return "hsl(220, 40%, 40%)"; // Gray/Blue fallback
  }
}

export function getRiskTailwindColor(category: string): string {
  switch (category?.toLowerCase()) {
    case 'safe':
      return "text-teal-400";
    case 'watch':
      return "text-blue-400";
    case 'moderate':
      return "text-amber-500";
    case 'high':
      return "text-orange-500";
    case 'critical':
      return "text-red-500";
    default:
      return "text-slate-400";
  }
}

export function getRiskBgColor(category: string): string {
  switch (category?.toLowerCase()) {
    case 'safe':
      return "bg-teal-500/10 text-teal-400 border-teal-500/20";
    case 'watch':
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    case 'moderate':
      return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    case 'high':
      return "bg-orange-500/10 text-orange-500 border-orange-500/20";
    case 'critical':
      return "bg-red-500/10 text-red-500 border-red-500/20";
    default:
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
  }
}
