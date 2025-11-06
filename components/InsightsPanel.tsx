'use client';

import { AgentInsight } from '@/lib/types';

interface InsightsPanelProps {
  insights: AgentInsight[];
  onGenerateInsights: () => void;
}

export default function InsightsPanel({ insights, onGenerateInsights }: InsightsPanelProps) {
  const insightTypeLabels = {
    suggestion: '提案',
    warning: '警告',
    encouragement: '応援',
    reminder: 'リマインダー',
  };

  const insightTypeColors = {
    suggestion: 'bg-blue-100 text-blue-800 border-blue-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    encouragement: 'bg-green-100 text-green-800 border-green-200',
    reminder: 'bg-purple-100 text-purple-800 border-purple-200',
  };

  const priorityColors = {
    high: 'border-l-4 border-red-500',
    medium: 'border-l-4 border-yellow-500',
    low: 'border-l-4 border-green-500',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">AIエージェントのインサイト</h2>
        <button
          onClick={onGenerateInsights}
          className="text-sm bg-primary-100 text-primary-700 px-3 py-1 rounded-lg hover:bg-primary-200 transition-colors"
        >
          更新
        </button>
      </div>

      {insights.length === 0 ? (
        <p className="text-gray-500 text-sm">インサイトがまだありません。記録を続けると、AIエージェントが自動的に分析します。</p>
      ) : (
        <div className="space-y-3">
          {insights.map((insight) => (
            <div
              key={insight.id}
              className={`p-4 rounded-lg border ${priorityColors[insight.priority]} ${insightTypeColors[insight.insight_type]}`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs font-semibold px-2 py-1 rounded">
                  {insightTypeLabels[insight.insight_type]}
                </span>
                <span className="text-xs opacity-75">
                  {insight.priority === 'high' ? '高' : insight.priority === 'medium' ? '中' : '低'}
                </span>
              </div>
              <p className="text-sm">{insight.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
