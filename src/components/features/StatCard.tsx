import React from 'react';
import { Card } from '../ui/Card';
import { ArrowUpRight, ArrowDownRight, BoxIcon } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
interface StatCardProps {
  title: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  icon: BoxIcon;
  color?: 'blue' | 'green' | 'orange' | 'purple';
}
export function StatCard({
  title,
  value,
  trend,
  trendUp,
  icon: Icon,
  color = 'blue'
}: StatCardProps) {
  const { t } = useLanguage();
  const colors = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
    green:
    'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
    orange:
    'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
    purple:
    'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400'
  };
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>
          <h3 className="text-2xl font-bold mt-2 text-gray-900 dark:text-white">
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-xl ${colors[color]}`}>
          <Icon size={24} />
        </div>
      </div>
      {trend &&
      <div className="mt-4 flex items-center text-sm">
          <span
          className={`flex items-center font-medium ${trendUp ? 'text-green-600' : 'text-red-600'}`}>

            {trendUp ?
          <ArrowUpRight size={16} className="mr-1" /> :

          <ArrowDownRight size={16} className="mr-1" />
          }
            {trend}
          </span>
          <span className="text-gray-400 ml-2">{t("o'tgan oyga nisbatan")}</span>
        </div>
      }
    </Card>);

}
